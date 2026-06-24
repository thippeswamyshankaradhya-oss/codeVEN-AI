import React, { useState, useEffect, useRef } from "react";
import StudentForm from "./components/StudentForm";
import Dashboard from "./components/Dashboard";
import AuthScreen from "./components/AuthScreen";
import { StudentInput, PredictionResult, ChatMessage, RegisteredStudent } from "./types";
import { 
  Sparkles, 
  BookOpen, 
  MessageSquare, 
  HelpCircle, 
  ChevronRight, 
  X, 
  Send,
  Zap, 
  Database, 
  Layers, 
  History, 
  Users,
  CheckCircle,
  AlertCircle,
  Clock,
  LogOut
} from "lucide-react";

export default function App() {
  const [currentStudent, setCurrentStudent] = useState<RegisteredStudent | null>(() => {
    const saved = localStorage.getItem("edupredict_current_student");
    return saved ? JSON.parse(saved) : null;
  });

  const [studentInput, setStudentInput] = useState<StudentInput | null>(() => {
    const saved = localStorage.getItem("edupredict_current_student");
    if (saved) {
      const studentObj: RegisteredStudent = JSON.parse(saved);
      return {
        studentName: studentObj.studentName,
        g1: studentObj.g1,
        g2: studentObj.g2,
        studyTime: studentObj.studyTime,
        absences: studentObj.absences,
        failures: studentObj.failures,
        subjects: studentObj.subjects
      };
    }
    return null;
  });

  const handleAuthSuccess = (student: RegisteredStudent) => {
    setCurrentStudent(student);
    localStorage.setItem("edupredict_current_student", JSON.stringify(student));
    
    const input: StudentInput = {
      studentName: student.studentName,
      g1: student.g1,
      g2: student.g2,
      studyTime: student.studyTime,
      absences: student.absences,
      failures: student.failures,
      subjects: student.subjects
    };
    setStudentInput(input);
    handleRunPredict(input);
  };

  const handleLogout = () => {
    setCurrentStudent(null);
    localStorage.removeItem("edupredict_current_student");
    setStudentInput(null);
    setPrediction(null);
  };
  
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"diagnostic" | "subjects">("diagnostic");
  
  // Chat States
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Welcome! I am your AI Success Advisor. Enter student metrics on the left, and I'll prescribe a study schedule & answer subject queries.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Prediction database state to render "Prediction History" over time
  const [historyList, setHistoryList] = useState<number[]>([52, 60, 48, 71, 80]);

  // Handle predictive submission
  const handleRunPredict = async (inputData: StudentInput) => {
    setIsLoading(true);
    setStudentInput(inputData);
    
    // Dynamically synchronize updated student profile so it applies immediately
    if (currentStudent) {
      const updatedStudent: RegisteredStudent = {
        ...currentStudent,
        studentName: inputData.studentName,
        g1: inputData.g1,
        g2: inputData.g2,
        studyTime: inputData.studyTime,
        absences: inputData.absences,
        failures: inputData.failures,
        subjects: inputData.subjects
      };
      setCurrentStudent(updatedStudent);
      localStorage.setItem("edupredict_current_student", JSON.stringify(updatedStudent));

      const storedStr = localStorage.getItem("edupredict_students");
      if (storedStr) {
        try {
          const studentsList: RegisteredStudent[] = JSON.parse(storedStr);
          const idx = studentsList.findIndex(s => s.studentName.toLowerCase() === currentStudent.studentName.toLowerCase());
          if (idx !== -1) {
            studentsList[idx] = updatedStudent;
            localStorage.setItem("edupredict_students", JSON.stringify(studentsList));
          }
        } catch (e) {
          console.error("Local storage sync error", e);
        }
      }
    }
    
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(inputData)
      });
      
      if (!response.ok) {
        throw new Error("Prediction API service error");
      }
      
      const result: PredictionResult = await response.json();
      setPrediction(result);
      
      // Save prediction to dynamic browser history simulation
      setHistoryList(prev => {
        const next = [...prev, result.score];
        if (next.length > 8) next.shift(); // Keep visual bounds elegant
        return next;
      });

      // Insert smart context into counselor chats
      setChatMessages(prev => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          role: "model",
          text: `🚨 Diagnostic generated for **${inputData.studentName}**. Predicted Category is **${result.category.toUpperCase()}** with a forecast Success Probability of ${result.score}%. A custom 3-step action workbook has been loaded. How can I help you study?`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      
    } catch (err) {
      console.error("Failed to run forecast:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Submit AI Chat message
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    const inputToSend = chatInput;
    setChatInput("");
    setIsChatLoading(true);

    try {
      // Package query alongside prediction context so response is accurate
      const payload = {
        message: inputToSend,
        history: chatMessages.slice(-6).map(m => ({ role: m.role, text: m.text })),
        studentProfile: prediction ? {
          category: prediction.category,
          score: prediction.score,
          assessment: prediction.assessment,
          g1: studentInput?.g1,
          g2: studentInput?.g2,
          studyTime: studentInput?.studyTime,
          absences: studentInput?.absences,
          subjects: studentInput?.subjects
        } : null
      };

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("Academic chatbot API failure");
      }

      const reply = await response.json();
      setChatMessages(prev => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: "model",
          text: reply.text || "I apologize, let's refocus on the study targets.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

    } catch (e) {
      console.error("Chat error:", e);
      setChatMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "model",
          text: "I faced a brief connection timeout, but I strongly advise checking your assigned Study Guide syllabus below. Let's discuss further!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatOpen]);

  // Quick setup baseline prediction on load of Alex Mercer
  useEffect(() => {
    if (studentInput) {
      handleRunPredict(studentInput);
    }
  }, []);

  if (!currentStudent) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="flex h-screen w-full bg-[#090e24] font-sans text-slate-800 overflow-hidden" id="applet-viewport">
      
      {/* 1. Static Sidebar / Ingestion Controls conforming to Geometric Balance */}
      <aside className="w-72 bg-[#0c132d] border-r border-slate-800 flex flex-col p-6 h-full shrink-0 shadow-sm" id="sidebar-panel">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-md">
            E
          </div>
          <span className="font-bold text-xl tracking-tight text-white">EduPredict AI</span>
        </div>

        <div className="space-y-6 flex-1 overflow-y-auto pr-1">
          {/* Active Session section */}
          <div>
            <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 mb-2 block">
              Active Session
            </label>
            <div className="bg-[#080d21] p-3 rounded-md border border-slate-800/80 flex items-center justify-between text-slate-350">
              <span className="text-xs font-semibold">CS_Batch_2026_A</span>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </div>

          {/* Quick-glance state metrics */}
          <div className="space-y-4">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-500 block">
              Data Ingestion
            </label>
            <div className="space-y-3">
              <div>
                <span className="text-xs text-slate-400 mb-1 block">Class Attendance (%)</span>
                <div className="h-1.5 w-full bg-slate-800 rounded-full">
                  <div 
                    className="h-1.5 bg-blue-500 rounded-full transition-all duration-300" 
                    style={{ width: `${studentInput ? Math.max(0, 100 - Math.round((studentInput.absences / 32) * 100)) : 100}%` }}
                  />
                </div>
                <span className="text-[10px] text-right block mt-1 font-mono text-slate-300">
                  {studentInput ? Math.max(0, 100 - Math.round((studentInput.absences / 32) * 100)) : 100}.0%
                </span>
              </div>

              {/* Overall Grade class widget */}
              <div>
                <span className="text-[10px] text-slate-400 mb-1 block">Overall Grade</span>
                <div className="px-3 py-2 bg-[#080d21] border border-slate-800 rounded text-sm font-mono text-slate-300 flex justify-between items-center">
                  <span>{studentInput?.g1 ?? 12}/20</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                    {(studentInput?.g1 ?? 12) >= 14 ? "Excellent" : (studentInput?.g1 ?? 12) >= 10 ? "Satisfied" : "Needs Imp."}
                  </span>
                </div>
              </div>

              {/* Weekly study behavior indicator */}
              <div className="pt-1.5">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 block">Study Track</span>
                <span className="text-xs font-semibold text-blue-400 bg-blue-950/25 border border-blue-900/30 py-1 px-2.5 rounded-lg inline-block">
                  {studentInput?.studyTime === 1 ? "Low (< 2h)" : 
                   studentInput?.studyTime === 2 ? "Medium (2-5h)" : 
                   studentInput?.studyTime === 3 ? "High (5-10h)" : "Very High (>10h)"}
                </span>
              </div>
            </div>
          </div>

          {/* Action button in sidebar to scroll to form */}
          <div className="pt-4">
            <button 
              onClick={() => {
                const element = document.getElementById("student-form-container");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-blue-500 transition-colors shadow-lg shadow-blue-950/50 cursor-pointer flex items-center justify-center gap-2"
            >
              <Layers className="w-4 h-4 text-white/80" />
              <span>Modify Inputs Form</span>
            </button>
          </div>
        </div>

        {/* Brand System Version info aligned with Design HTML */}
        <div className="mt-auto font-sans">
          <div className="bg-blue-950/20 p-4 rounded-xl border border-blue-900/30">
            <p className="text-xs font-semibold text-blue-300 mb-1">Academic Monitor v2.4</p>
            <p className="text-[10px] text-blue-400 leading-tight">ML Categorization Engine: Random Forest v1.2</p>
          </div>
        </div>
      </aside>

      {/* 2. Main Dashboard panel with scrollable workspace */}
      <main className="flex-1 flex flex-col h-full bg-[#070b1e] overflow-hidden" id="dashboard-master-panel">
        
        {/* Header toolbar */}
        <header className="p-8 border-b border-slate-800 bg-[#0c132d] shrink-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white">Student Performance Dashboard</h1>
            <p className="text-slate-400">Detailed classification and personalized learning interventions.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Last Sync</p>
              <p className="text-sm font-medium text-slate-300">June 2, 2026 • 13:55 UTC</p>
            </div>

            {/* Student Profile Identity Indicator */}
            <div className="flex items-center gap-2.5 bg-[#080d21] border border-slate-800 px-3.5 py-2 rounded-xl">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                {currentStudent?.studentName.charAt(0).toUpperCase()}
              </div>
              <div className="text-left">
                <p className="text-[9px] font-bold text-slate-500 uppercase leading-none">Logged In</p>
                <p className="text-xs font-semibold text-slate-200 mt-1 max-w-[124px] truncate">{currentStudent?.studentName}</p>
              </div>
              <button 
                onClick={handleLogout}
                title="Sign Out Student Profile"
                className="ml-2 p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
            
            {/* Quick Consultation Trigger button */}
            <button
              onClick={() => setIsChatOpen(!isChatOpen)}
              className="relative flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 px-4 rounded-xl text-xs font-semibold border border-blue-500 transition-all cursor-pointer shadow-md"
            >
              <MessageSquare className="w-4 h-4 text-white" />
              <span>AI Advisor Chat</span>
              <span className="absolute -top-1.5 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
              </span>
            </button>
          </div>
        </header>

        {/* Custom Navigation Tab Bar */}
        <div className="flex border-b border-slate-800 bg-[#0c132d] px-8 py-3.5 gap-6 shrink-0 z-10" id="tabs-navbar-container">
          <button
            type="button"
            id="tab-trigger-diagnostic"
            onClick={() => setActiveTab("diagnostic")}
            className={`flex items-center gap-2 pb-2 text-xs font-bold uppercase tracking-wider transition-all relative cursor-pointer border-0 ${
              activeTab === "diagnostic" 
                ? "text-blue-400 font-bold" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>Academic Diagnostics</span>
            {activeTab === "diagnostic" && (
              <div className="absolute bottom-[-15px] left-0 right-0 h-0.5 bg-blue-500 rounded-full animate-fade-in" />
            )}
          </button>
          <button
            type="button"
            id="tab-trigger-workbooks"
            onClick={() => setActiveTab("subjects")}
            className={`flex items-center gap-2 pb-2 text-xs font-bold uppercase tracking-wider transition-all relative cursor-pointer border-0 ${
              activeTab === "subjects" 
                ? "text-blue-400 font-bold" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Interactive Course Workbooks</span>
            {activeTab === "subjects" && (
              <div className="absolute bottom-[-15px] left-0 right-0 h-0.5 bg-blue-500 rounded-full animate-fade-in" />
            )}
          </button>
        </div>

        {/* Dynamic Inner Workspace Grid Layout (Matches Metric blocks and central sections) */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          
          {/* A. Dynamic Highlights Metric Blocks */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            {/* Metric Card 1: Confidence probability block */}
            <div className="bg-[#0c132d] p-5 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden group">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Prediction Confidence</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-white">94.2%</span>
                <span className="text-xs text-green-400 font-bold">+0.8%</span>
              </div>
            </div>

            {/* Metric Card 2: Student Category summary indicators */}
            <div className="bg-[#0c132d] p-5 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden group">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Engagement Score</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-white">
                  {prediction?.category === "Good" ? "High" : prediction?.category === "Poor" ? "Low" : "Medium"}
                </span>
                <span className="text-xs text-blue-400 font-bold">Tier A</span>
              </div>
            </div>

            {/* Metric Card 3: Dynamic Warning checklist progress */}
            <div className="bg-[#0c132d] p-5 rounded-2xl border border-slate-805 border-slate-800 shadow-sm relative overflow-hidden group">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">At-Risk Students</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-white">04</span>
                <span className="text-xs text-rose-400 font-bold">↓ 12%</span>
              </div>
            </div>

          </div>

          {/* B. Central section: Form on Left and secondary metrics / Dashboard on active prediction */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
            
            {/* Left Columns (Input list & Prediction Workspace results view) */}
            <div className={`${activeTab === "subjects" ? "xl:col-span-3" : "xl:col-span-2"} space-y-6`}>
              
              {/* Form to submit parameters */}
              {activeTab === "diagnostic" && (
                <StudentForm 
                  onSubmit={handleRunPredict} 
                  isLoading={isLoading} 
                  initialData={studentInput}
                />
              )}
              
              {/* Dashboard metrics of prediction results, if available */}
              {prediction ? (
                <Dashboard 
                  prediction={prediction} 
                  student={studentInput || {
                    studentName: currentStudent?.studentName || "Student",
                    g1: currentStudent?.g1 ?? 12,
                    g2: currentStudent?.g2 ?? 11,
                    studyTime: currentStudent?.studyTime ?? 2,
                    absences: currentStudent?.absences ?? 4,
                    failures: currentStudent?.failures ?? 0,
                    subjects: currentStudent?.subjects ?? ""
                  }}
                  onOpenChat={() => setIsChatOpen(true)}
                  viewMode={activeTab}
                />
              ) : (
                <div className="bg-[#0c132d] rounded-3xl border border-slate-800 shadow-lg p-12 text-center text-slate-400 space-y-3">
                  <BookOpen className="w-12 h-12 text-slate-500 mx-auto" />
                  <h3 className="font-bold text-white font-display text-base">Awaiting Predictive Run</h3>
                  <p className="text-xs max-w-sm mx-auto text-slate-400 leading-relaxed">
                    Set class grades, study habits, and absences above, then click 'Forecast Academic Success' to load early results warnings.
                  </p>
                </div>
              )}
            </div>
 
            {/* Right Column: Dynamic Machine Learning Analytics Sidebar Conforming to Geometric Balance */}
            {activeTab === "diagnostic" && (
              <div className="space-y-6">
                
                {/* Feature Importance panel */}
                <div className="bg-[#0c132d] border border-slate-800 rounded-3xl p-6 text-white shadow-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <Layers className="w-5 h-5 text-blue-405 text-blue-400 shrink-0" />
                    <h3 className="text-sm font-bold uppercase tracking-widest text-[#94a3b8]">Feature Importance</h3>
                  </div>
                  <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
                    Relative impact index computed by the internal Random Forest Decision nodes during classification splits.
                  </p>
  
                  <div className="space-y-4">
                    {/* Attendance */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase font-medium">
                        <span className="text-slate-300">Attendance Impact</span>
                        <span className="text-blue-400">High</span>
                      </div>
                      <div className="h-1 w-full bg-slate-800 rounded-full">
                        <div className="h-1 bg-blue-500 rounded-full" style={{ width: "80%" }}></div>
                      </div>
                    </div>
  
                    {/* Previous midterm grades */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase font-medium">
                        <span className="text-slate-300">Previous Marks</span>
                        <span className="text-blue-400">Medium</span>
                      </div>
                      <div className="h-1 w-full bg-slate-800 rounded-full">
                        <div className="h-1 bg-blue-500 rounded-full" style={{ width: "60%" }}></div>
                      </div>
                    </div>
  
                    {/* Social Interaction / study time */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] uppercase font-medium">
                        <span className="text-slate-300">Social Interaction & Hours</span>
                        <span className="text-blue-400">Low</span>
                      </div>
                      <div className="h-1 w-full bg-slate-800 rounded-full">
                        <div className="h-1 bg-blue-500 rounded-full" style={{ width: "25%" }}></div>
                      </div>
                    </div>
                  </div>
                </div>
  
                {/* Dynamic Prediction History Chart Block from Visual Designer */}
                <div className="bg-[#0c132d] border border-slate-800 rounded-3xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <History className="w-5 h-5 text-blue-400 shrink-0" />
                    <h3 className="text-xs font-bold uppercase text-slate-400">Prediction History</h3>
                  </div>
  
                  {/* Graph Columns wrapper */}
                  <div className="flex gap-2 items-end h-20">
                    {historyList.map((sc, index) => {
                      // map to specific blue heights & classes in Geometric Balance
                      const heightPercent = Math.max(15, Math.min(100, sc));
                      let colorClass = "bg-blue-900/40 border border-blue-800/30";
                      if (index === 1) colorClass = "bg-blue-800/40 border border-blue-700/30";
                      else if (index === 2) colorClass = "bg-blue-700/50 border border-blue-600/30";
                      else if (index === 3) colorClass = "bg-blue-600/70 border border-blue-500/20";
                      else if (index >= 4) colorClass = "bg-blue-500";
  
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-1 group relative cursor-pointer" title={`Score: ${sc}%`}>
                          {/* Bar fill element */}
                          <div 
                            className={`w-full rounded-t-sm transition-all duration-300 ${colorClass}`}
                            style={{ height: `${heightPercent}%` }} 
                          />
                        </div>
                      );
                    })}
                  </div>
                  
                  <p className="text-[10px] text-center mt-3 text-slate-400">Growth Trend over {historyList.length} Weeks</p>
                </div>
  
                {/* Course Credit Info Block */}
                <div className="bg-blue-600 border border-blue-500/30 rounded-3xl p-6 text-white relative overflow-hidden shadow-md shadow-slate-950/20">
                  <div className="absolute right-0 top-0 translate-x-6 -translate-y-6 w-24 h-24 bg-white/10 rounded-full pointer-events-none" />
                  <h4 className="text-xs font-black tracking-widest uppercase text-blue-200 mb-2">Degree Track Milestones</h4>
                  <div className="space-y-3.5 text-xs text-blue-100">
                    <div className="flex gap-2 items-start">
                      <span className="bg-blue-800 text-center text-white text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">W1-2</span>
                      <p className="leading-tight">Set up monitoring profiles and course registry (Completed)</p>
                    </div>
                    <div className="flex gap-2 items-start">
                      <span className="bg-blue-800 text-center text-white text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">W3-5</span>
                      <p className="leading-tight">Train classification models and forecast student success categories (Completed)</p>
                    </div>
                    <div className="flex gap-2 items-start">
                      <span className="bg-[#080d21] text-center text-white text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">W6-10</span>
                      <p className="leading-tight">Log subject tests and report assignment submission compliance (Active)</p>
                    </div>
                  </div>
                </div>
  
              </div>
            )}
  
          </div>

        </div>

      </main>

      {/* 3. Deep-docked AI Counselor Chat Drawer */}
      <div className={`fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm transition-all duration-300 ${
        isChatOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`} id="ai-chat-drawer-container">
        
        {/* Gray Backdrop close area */}
        <div className="flex-1" onClick={() => setIsChatOpen(false)} />

        {/* Floating drawer body */}
        <div className={`w-full max-w-md bg-[#0c132d] border-l border-slate-800 h-full shadow-2xl flex flex-col transform transition-transform duration-300 ${
          isChatOpen ? 'translate-x-0' : 'translate-x-full'
        }`}>
          
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-800 bg-gradient-to-r from-[#0c132d] to-[#080d21] text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-400" />
              <div>
                <h3 className="font-semibold text-sm font-display">Academic Counselor AI</h3>
                <p className="text-[10px] text-slate-400">Prescriptive Study Planner</p>
              </div>
            </div>
            <button 
              onClick={() => setIsChatOpen(false)}
              className="p-1 rounded-lg hover:bg-slate-800 transition-colors text-slate-350 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current profile summary badge */}
          <div className="bg-blue-950/20 px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between text-xs font-semibold text-blue-300 shrink-0">
            <span>Advice Scope: {studentInput?.studentName ?? 'Anonymous'}</span>
            <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded tracking-wider ${
              prediction?.category === 'Good' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/30' :
              prediction?.category === 'Poor' ? 'bg-[#3f1620] text-rose-400 border border-rose-800/30' :
              'bg-amber-950/40 text-amber-400 border border-amber-800/30'
            }`}>
              Tier: {prediction?.category ?? 'Pending prediction'}
            </span>
          </div>

          {/* Chat message logs area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#070b1e]">
            {chatMessages.map((msg, i) => {
              const isUser = msg.role === "user";
              return (
                <div key={msg.id || i} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-sm leading-relaxed ${
                    isUser 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-[#0c132d] text-slate-200 rounded-bl-none border border-slate-800'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-[9px] font-semibold text-slate-500 mt-1 font-mono px-1">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {isChatLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-450 bg-[#0c132d] border-slate-800 text-slate-400 p-3 rounded-xl border w-40 animate-pulse">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-200"></span>
                </div>
                <span>Advisor thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Form panel */}
          <form onSubmit={handleSendChatMessage} className="p-4 border-t border-slate-800 bg-[#0c132d] shrink-0">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask e.g., 'give me a targeted 5-day study plan'..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                disabled={isChatLoading}
                className="flex-1 px-3.5 py-2.5 text-xs bg-[#080d21] border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-[#070b1e] placeholder-slate-500 transition-all"
              />
              <button
                type="submit"
                disabled={isChatLoading || !chatInput.trim()}
                className="bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 p-2.5 rounded-xl transition-all cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
