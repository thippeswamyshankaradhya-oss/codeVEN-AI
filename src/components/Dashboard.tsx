import React, { useState, useEffect } from "react";
import { PredictionResult, StudentInput } from "../types";
import { 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  BookOpen, 
  TrendingUp, 
  AlertCircle,
  ThumbsUp, 
  ListChecks, 
  BookOpenCheck,
  Award,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  Trash2,
  Plus
} from "lucide-react";

interface DashboardProps {
  prediction: PredictionResult;
  student: StudentInput;
  onOpenChat: () => void;
  viewMode?: "diagnostic" | "subjects";
}

export default function Dashboard({ prediction, student, onOpenChat, viewMode = "diagnostic" }: DashboardProps) {
  const { category, score, assessment, tasks, weaknesses, strengths, studyGuide, source } = prediction;

  const [activeSubject, setActiveSubject] = useState<string | null>(null);

  // Custom subject detail types and state
  const [subjectData, setSubjectData] = useState<Record<string, {
    tests: { id: string; name: string; score: number; maxScore: number; completed: boolean }[];
    assignments: { id: string; name: string; status: "Completed" | "Pending" | "Graded" | "Late"; score?: number; maxScore?: number }[];
  }>>(() => {
    const key = `edupredict_subdetails_${student.studentName}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {};
  });

  // Sync to localStorage
  useEffect(() => {
    const key = `edupredict_subdetails_${student.studentName}`;
    localStorage.setItem(key, JSON.stringify(subjectData));
  }, [subjectData, student.studentName]);

  // Form inputs for tests and assignments
  const [newTestName, setNewTestName] = useState("");
  const [newTestScore, setNewTestScore] = useState<number>(80);
  const [newTestMax, setNewTestMax] = useState<number>(100);

  const [newAssignName, setNewAssignName] = useState("");
  const [newAssignStatus, setNewAssignStatus] = useState<string>("Completed");

  // Get specific subject details or return predefined defaults
  const getSubjectOrCreateDefault = (subjectName: string) => {
    if (subjectData[subjectName]) {
      return subjectData[subjectName];
    }
    const defaultDetail = {
      tests: [],
      assignments: []
    };
    return defaultDetail;
  };

  const updateActiveSubjectData = (updater: (data: {
    tests: { id: string; name: string; score: number; maxScore: number; completed: boolean }[];
    assignments: { id: string; name: string; status: "Completed" | "Pending" | "Graded" | "Late"; score?: number; maxScore?: number }[];
  }) => {
    tests: { id: string; name: string; score: number; maxScore: number; completed: boolean }[];
    assignments: { id: string; name: string; status: "Completed" | "Pending" | "Graded" | "Late"; score?: number; maxScore?: number }[];
  }) => {
    if (!activeSubject) return;
    const current = getSubjectOrCreateDefault(activeSubject);
    const updated = updater(current);
    setSubjectData(prev => ({
      ...prev,
      [activeSubject]: updated
    }));
  };

  // Track checked state of interactive academic tasks
  const [checkedTasks, setCheckedTasks] = useState<Record<number, boolean>>({});

  // Reset task checklist state when prediction results update
  useEffect(() => {
    setCheckedTasks({});
  }, [prediction]);

  const handleToggleTask = (index: number) => {
    setCheckedTasks(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const totalTasks = tasks.length;
  const completedTasks = Object.values(checkedTasks).filter(Boolean).length;
  const taskProgressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Dynamic Theme Colors
  const getThemeColors = () => {
    switch (category) {
      case "Good":
        return {
          bg: "bg-emerald-50/70 border-emerald-100",
          accentText: "text-emerald-700",
          pillBg: "bg-emerald-100 text-emerald-800",
          progressColor: "bg-emerald-600",
          gradient: "from-emerald-500 to-teal-600",
          iconBg: "bg-emerald-50 text-emerald-600",
          shadow: "shadow-emerald-100/50"
        };
      case "Poor":
        return {
          bg: "bg-rose-50/70 border-rose-100",
          accentText: "text-rose-700",
          pillBg: "bg-rose-100 text-rose-800",
          progressColor: "bg-rose-600",
          gradient: "from-rose-500 to-red-600",
          iconBg: "bg-rose-50 text-rose-600",
          shadow: "shadow-rose-100/50"
        };
      default:
        return {
          bg: "bg-amber-50/70 border-amber-100",
          accentText: "text-amber-700",
          pillBg: "bg-amber-100 text-amber-800",
          progressColor: "bg-amber-600",
          gradient: "from-amber-500 to-orange-600",
          iconBg: "bg-amber-50 text-amber-600",
          shadow: "shadow-amber-100/50"
        };
    }
  };

  const colors = getThemeColors();

  const subjectsList = student.subjects ? student.subjects.split(",").map(s => s.trim()).filter(Boolean) : [];

  if (viewMode === "subjects" && activeSubject) {
    const data = getSubjectOrCreateDefault(activeSubject);
    const tests = data.tests;
    const assignments = data.assignments;
    const completedTests = tests.filter(t => t.completed);
    const avgTestScore = completedTests.length > 0 
      ? Math.round(completedTests.reduce((acc, t) => acc + (t.score / t.maxScore) * 100, 0) / completedTests.length)
      : 0;

    const completedAssignmentsCount = assignments.filter(a => a.status === "Completed" || a.status === "Graded").length;
    const totalAssignments = assignments.length;
    const assignmentProgressPercent = totalAssignments > 0 ? Math.round((completedAssignmentsCount / totalAssignments) * 100) : 0;

    let rankBadge = "At-Risk Target";
    let rankColor = "text-rose-400 border-rose-800 bg-[#3f1620]/40";
    if (avgTestScore >= 75 && assignmentProgressPercent >= 70) {
      rankBadge = "Excellent Progress";
      rankColor = "text-emerald-400 border-emerald-800 bg-[#072d1f]/40";
    } else if (avgTestScore >= 50 && assignmentProgressPercent >= 40) {
      rankBadge = "Average Progress";
      rankColor = "text-amber-400 border-amber-800 bg-amber-950/15";
    }

    const handleAddTestLocal = (e: React.FormEvent) => {
      e.preventDefault();
      updateActiveSubjectData((curr) => ({
        ...curr,
        tests: [
          ...curr.tests,
          {
            id: `test-${Date.now()}`,
            name: newTestName.trim() || `Test ${curr.tests.length + 1}`,
            score: newTestScore,
            maxScore: newTestMax,
            completed: true
          }
        ]
      }));
      setNewTestName("");
    };

    const handleAddAssignmentLocal = (e: React.FormEvent) => {
      e.preventDefault();
      updateActiveSubjectData((curr) => ({
        ...curr,
        assignments: [
          ...curr.assignments,
          {
            id: `assign-${Date.now()}`,
            name: newAssignName.trim() || `Assignment ${curr.assignments.length + 1}`,
            status: newAssignStatus as any
          }
        ]
      }));
      setNewAssignName("");
    };

    const handleRemoveTest = (id: string) => {
      updateActiveSubjectData(curr => ({
        ...curr,
        tests: curr.tests.filter(t => t.id !== id)
      }));
    };

    const handleToggleTestCompleted = (id: string) => {
      updateActiveSubjectData(curr => ({
        ...curr,
        tests: curr.tests.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
      }));
    };

    const handleUpdateTestScore = (id: string, newScore: number) => {
      updateActiveSubjectData(curr => ({
        ...curr,
        tests: curr.tests.map(t => t.id === id ? { ...t, score: newScore } : t)
      }));
    };

    const handleRemoveAssignment = (id: string) => {
      updateActiveSubjectData(curr => ({
        ...curr,
        assignments: curr.assignments.filter(a => a.id !== id)
      }));
    };

    const handleUpdateAssignmentStatus = (id: string, newStatus: string) => {
      updateActiveSubjectData(curr => ({
        ...curr,
        assignments: curr.assignments.map(a => a.id === id ? { ...a, status: newStatus as any } : a)
      }));
    };

    return (
      <div className="space-y-6 animate-fade-in" id="subject-detail-view">
        
        {/* Back and Title Navigation strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0c132d] p-6 border border-slate-800 rounded-3xl">
          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={() => setActiveSubject(null)}
              className="flex items-center justify-center p-2.5 bg-[#080d21] border border-slate-800 text-slate-400 hover:text-white rounded-xl transition-all hover:bg-slate-800 shrink-0 cursor-pointer"
              title="Go Back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-white font-sans">{activeSubject} Detail Workspace</h2>
              <p className="text-xs text-slate-400">Monitoring custom tests performance, repetitions, and assignment metrics</p>
            </div>
          </div>
          <div className={`px-3 py-1.5 border rounded-lg text-xs font-bold font-mono ${rankColor}`}>
            {rankBadge}
          </div>
        </div>

        {/* Overview metric panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#0c132d] p-5 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Subject Test Average</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">{avgTestScore}%</span>
              <span className="text-xs text-blue-400">({completedTests.length} tests completed)</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-blue-500 transition-all duration-350" style={{ width: `${avgTestScore}%` }} />
            </div>
          </div>

          <div className="bg-[#0c132d] p-5 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Assignment Submissions</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">{assignmentProgressPercent}%</span>
              <span className="text-xs text-emerald-400">({completedAssignmentsCount}/{totalAssignments} submitted)</span>
            </div>
            <div className="h-1.5 w-full bg-slate-800 rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all duration-350" style={{ width: `${assignmentProgressPercent}%` }} />
            </div>
          </div>

          <div className="bg-[#0c132d] p-5 rounded-2xl border border-slate-800 shadow-sm relative overflow-hidden">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Total Lecturing Absences</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-white">{student.absences}</span>
              <span className={`text-xs font-bold ${student.absences > 12 ? 'text-rose-400 font-bold animate-pulse' : 'text-slate-400'}`}>
                {student.absences > 12 ? 'Over Limit Alert!' : 'Secure Attendance'}
              </span>
            </div>
            <p className="text-[9px] text-slate-500 mt-2 font-mono leading-none">Standard critical threshold: max 12 absences permitted</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Tests and Milestones Config Panel */}
          <div className="bg-[#0c132d] rounded-2xl shadow-sm border border-slate-800 p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Subject Tests Entries</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">Total: {tests.length}</span>
            </div>

            {tests.length === 0 ? (
              <div className="p-8 bg-[#080d21] rounded-xl text-center text-slate-500 text-xs text-slate-400">
                No tests logged. Please seed a test using the quick form below.
              </div>
            ) : (
              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                {tests.map((test) => (
                  <div key={test.id} className="p-4 bg-[#080d21] border border-slate-800 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          checked={test.completed}
                          onChange={() => handleToggleTestCompleted(test.id)}
                          className="w-4 h-4 text-blue-600 bg-slate-900 border-slate-800 rounded focus:ring-blue-500 cursor-pointer"
                        />
                        <span className={`text-xs font-bold ${test.completed ? 'text-slate-300' : 'text-slate-500 line-through'}`}>{test.name}</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => handleRemoveTest(test.id)}
                        className="p-1 text-slate-500 hover:text-rose-400 hover:bg-slate-800/55 rounded transition-all cursor-pointer"
                        title="Remove test"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                        <span>Score:</span>
                        <span className="text-blue-400 font-bold">{test.score} / {test.maxScore}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <input 
                          type="range"
                          min="0"
                          max={test.maxScore}
                          value={test.score}
                          onChange={(e) => handleUpdateTestScore(test.id, parseInt(e.target.value) || 0)}
                          disabled={!test.completed}
                          className="flex-1 accent-blue-500 h-1 bg-slate-800 rounded-lg cursor-pointer disabled:opacity-30"
                        />
                        <span className="text-xs font-mono text-slate-400 font-bold min-w-[28px] text-right">
                          {test.maxScore > 0 ? Math.round((test.score / test.maxScore) * 100) : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Add Test Form */}
            <form onSubmit={handleAddTestLocal} className="p-4 bg-[#080d21] border border-slate-800 rounded-xl space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Add New Test Component</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input 
                  type="text" 
                  placeholder="Test name, e.g., Test 4"
                  value={newTestName}
                  onChange={(e) => setNewTestName(e.target.value)}
                  className="px-3 py-2 bg-[#090e24] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <div className="flex gap-1.5">
                  <div className="flex-1 flex items-center bg-[#090e24] border border-slate-800 rounded-lg overflow-hidden px-2">
                    <span className="text-[10px] text-slate-500 mr-2">Score</span>
                    <input 
                      type="number"
                      min="0"
                      max={newTestMax}
                      value={newTestScore}
                      onChange={(e) => setNewTestScore(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-transparent border-0 text-xs text-white focus:outline-none focus:ring-0 p-0 text-center"
                    />
                  </div>
                  <div className="flex-1 flex items-center bg-[#090e24] border border-slate-800 rounded-lg overflow-hidden px-2">
                    <span className="text-[10px] text-slate-500 mr-2">Max</span>
                    <input 
                      type="number"
                      min="1"
                      value={newTestMax}
                      onChange={(e) => setNewTestMax(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full bg-transparent border-0 text-xs text-white focus:outline-none focus:ring-0 p-0 text-center"
                    />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md active:translate-y-0.5 cursor-pointer border-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Test Entry</span>
              </button>
            </form>
          </div>

          {/* Assignments panel */}
          <div className="bg-[#0c132d] rounded-2xl shadow-sm border border-slate-800 p-6 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpenCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Subject Assignments</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">Assigned: {assignments.length}</span>
            </div>

            {assignments.length === 0 ? (
              <div className="p-8 bg-[#080d21] rounded-xl text-center text-slate-500 text-xs text-slate-400">
                No assignments logged. Please add one below to monitor compliance.
              </div>
            ) : (
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {assignments.map((assign) => (
                  <div key={assign.id} className="p-3.5 bg-[#080d21] border border-slate-800 rounded-xl flex items-center justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <span className="text-xs font-bold text-slate-200 block">{assign.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono">Mandatory Compliance Workbook</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <select 
                        value={assign.status}
                        onChange={(e) => handleUpdateAssignmentStatus(assign.id, e.target.value)}
                        className="bg-[#090e24] border border-slate-800 text-xs text-slate-300 py-1.5 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                      >
                        <option value="Completed" className="bg-[#0c132d]">Completed</option>
                        <option value="Pending" className="bg-[#0c132d]">Pending</option>
                        <option value="Late" className="bg-[#0c132d]">Late</option>
                        <option value="Graded" className="bg-[#0c132d]">Graded</option>
                      </select>

                      <button 
                        type="button"
                        onClick={() => handleRemoveAssignment(assign.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800/50 rounded transition-all cursor-pointer border-0"
                        title="Remove Assignment"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-slate-405" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Add Assignment Form */}
            <form onSubmit={handleAddAssignmentLocal} className="p-4 bg-[#080d21] border border-slate-800 rounded-xl space-y-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Add Assignment Submission</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input 
                  type="text" 
                  placeholder="Assignment name, e.g. Assignment 3"
                  value={newAssignName}
                  onChange={(e) => setNewAssignName(e.target.value)}
                  className="px-3 py-2 bg-[#090e24] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <select 
                  value={newAssignStatus}
                  onChange={(e) => setNewAssignStatus(e.target.value)}
                  className="px-3 py-2 bg-[#090e24] border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="Late">Late</option>
                  <option value="Graded">Graded</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md active:translate-y-0.5 cursor-pointer border-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Assignment Entry</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === "subjects") {
    return (
      <div className="space-y-6 animate-fade-in" id="subjects-overall-grid-view">
        {/* Interactive Subject Workbooks Selector Panel */}
        <div className="bg-[#0c132d] rounded-2xl border border-slate-800 p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-800/85">
            <div className="p-3 bg-[#080d21] text-blue-400 border border-slate-800 rounded-xl">
              <BookOpen className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white font-sans">Subject Tracking Workbooks Workspace</h3>
              <p className="text-xs text-slate-400">Select any active monitored course workbook below to enter grades, marks repetitions, or verify submissions compliance.</p>
            </div>
          </div>

          {subjectsList.length === 0 ? (
            <div className="p-12 bg-[#080d21]/60 text-center border border-slate-850 rounded-xl text-xs text-slate-400 space-y-2">
              <BookOpen className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
              <p className="font-semibold text-white">No Monitored Subjects Added</p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">Please return to the "Overall Diagnostic Tracker" tab and use the Academic Diagnostics form to add subject names to monitor.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {subjectsList.map((subject) => {
                const data = getSubjectOrCreateDefault(subject);
                const totalT = data.tests.length;
                const completedT = data.tests.filter(t => t.completed).length;
                const completedA = data.assignments.filter(a => a.status === "Completed" || a.status === "Graded").length;

                return (
                  <div 
                    key={subject}
                    onClick={() => setActiveSubject(subject)}
                    className="bg-[#080d21] border border-slate-850 hover:border-slate-700/80 p-5 rounded-2xl cursor-pointer transition-all hover:scale-[1.02] flex flex-col justify-between group h-40 shadow-sm"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-blue-400 uppercase tracking-widest bg-blue-950/40 border border-blue-900/10 px-2.5 py-0.5 rounded">Active Workbook</span>
                        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                      </div>
                      <h4 className="text-xs font-bold text-white font-sans line-clamp-1 group-hover:text-blue-300 transition-all uppercase tracking-wide">{subject}</h4>
                    </div>

                    <div className="pt-3 border-t border-slate-800/60 grid grid-cols-2 gap-2 text-left">
                      <div>
                        <span className="text-[10px] uppercase font-semibold font-mono tracking-wider text-slate-400 block">Tests</span>
                        <span className="text-xs font-mono font-bold text-slate-200">{completedT} / {totalT} Done</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-semibold font-mono tracking-wider text-slate-400 block">Assignments</span>
                        <span className="text-xs font-mono font-bold text-slate-200">{completedA} submitted</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Calculate overall progress across all subjects
  let totalTestsCount = 0;
  let completedTestsCount = 0;
  let testScoresSum = 0;
  let totalAssignmentsCount = 0;
  let completedAssignmentsCount = 0;

  subjectsList.forEach(subjectName => {
    const data = getSubjectOrCreateDefault(subjectName);
    data.tests.forEach(t => {
      totalTestsCount++;
      if (t.completed) {
        completedTestsCount++;
        testScoresSum += (t.score / t.maxScore) * 100;
      }
    });
    data.assignments.forEach(a => {
      totalAssignmentsCount++;
      if (a.status === "Completed" || a.status === "Graded") {
        completedAssignmentsCount++;
      }
    });
  });

  const cumulativeTestAverage = completedTestsCount > 0 ? Math.round(testScoresSum / completedTestsCount) : 0;
  const cumulativeAssignmentRate = totalAssignmentsCount > 0 ? Math.round((completedAssignmentsCount / totalAssignmentsCount) * 100) : 0;
  
  const overallWorkspaceProgress = totalTestsCount === 0 && totalAssignmentsCount === 0 
    ? 0 
    : Math.round(
        (totalTestsCount > 0 ? cumulativeTestAverage : 0) + 
        (totalAssignmentsCount > 0 ? cumulativeAssignmentRate : 0)
      ) / ((totalTestsCount > 0 ? 1 : 0) + (totalAssignmentsCount > 0 ? 1 : 0) || 1);

  const roundedOverallProgress = Math.round(overallWorkspaceProgress);

  return (
    <div className="space-y-6" id="dashboard-main-view">
      
      {/* 1. Header Hero Card with Geometric Category Outcome Banner */}
      <div className="bg-[#0c132d] rounded-3xl border border-slate-800 shadow-md flex flex-col overflow-hidden transition-all duration-300 animate-fade-in">
        
        {/* Dynamic Class Status Header Panel */}
        {category === "Good" ? (
          <div className="bg-emerald-950/20 p-8 border-b border-emerald-900/30 flex items-center justify-between">
            <div>
              <div className="bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 text-[10px] font-bold uppercase px-2 py-1 rounded tracking-widest mb-3 inline-block">
                Tier A Academic Rank
              </div>
              <h2 className="text-4xl font-black text-emerald-400 uppercase leading-none">
                GOOD RECORD
              </h2>
              <p className="text-xs text-emerald-500 font-mono mt-2 uppercase tracking-wider">
                {student.studentName} — {student.subjects}
              </p>
            </div>
            <div className="w-16 h-16 bg-[#0c132d] rounded-full flex items-center justify-center border-4 border-emerald-800/40 shadow-inner shrink-0">
              <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            </div>
          </div>
        ) : category === "Poor" ? (
          <div className="bg-rose-950/20 p-8 border-b border-rose-900/30 flex items-center justify-between">
            <div>
              <div className="bg-rose-950/60 border border-rose-800/40 text-rose-400 text-[10px] font-bold uppercase px-2 py-1 rounded tracking-widest mb-3 inline-block">
                Tier C Academic Warning
              </div>
              <h2 className="text-4xl font-black text-rose-400 uppercase leading-none">
                AT RISK RECORD
              </h2>
              <p className="text-xs text-rose-500 font-mono mt-2 uppercase tracking-wider">
                {student.studentName} — {student.subjects}
              </p>
            </div>
            <div className="w-16 h-16 bg-[#0c132d] rounded-full flex items-center justify-center border-4 border-rose-800/40 shadow-inner shrink-0">
              <AlertCircle className="w-8 h-8 text-rose-400" />
            </div>
          </div>
        ) : (
          <div className="bg-amber-950/15 p-8 border-b border-amber-900/30 flex items-center justify-between">
            <div>
              <div className="bg-amber-950/60 border border-amber-800/40 text-amber-400 text-[10px] font-bold uppercase px-2 py-1 rounded tracking-widest mb-3 inline-block">
                Tier B Performance Track
              </div>
              <h2 className="text-4xl font-black text-amber-400 uppercase leading-none">
                AVERAGE RECORD
              </h2>
              <p className="text-xs text-amber-500 font-mono mt-2 uppercase tracking-wider">
                {student.studentName} — {student.subjects}
              </p>
            </div>
            <div className="w-16 h-16 bg-[#0c132d] rounded-full flex items-center justify-center border-4 border-amber-800/40 shadow-inner shrink-0">
              <AlertTriangle className="w-8 h-8 text-amber-400" />
            </div>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5 flex-1">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Diagnostic Assessment Narrative
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {assessment}
              </p>
            </div>

            {/* Circular Success Index Probability Key */}
            <div className="flex items-center gap-4 bg-[#080d21] p-4 border border-slate-800/80 rounded-2xl shadow-inner max-w-sm">
              <div className="relative flex items-center justify-center shrink-0">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle cx="32" cy="32" r="28" className="stroke-slate-800 fill-none" strokeWidth="6" />
                  <circle 
                    cx="32" 
                    cy="32" 
                    r="28" 
                    className={`fill-none transition-all duration-500 ${category === 'Good' ? 'stroke-emerald-500' : category === 'Poor' ? 'stroke-rose-500' : 'stroke-amber-500'}`}
                    strokeWidth="6" 
                    strokeDasharray={`${2 * Math.PI * 28}`} 
                    strokeDashoffset={`${2 * Math.PI * 28 * (1 - score / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-sm font-bold font-mono text-white">{score}%</span>
              </div>
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Early Success Index</p>
                <p className="text-xs text-slate-400 leading-tight">Calculated pass likelihood</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of details: Analytics Charts & Performance Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Panel A: Grade Trends and Attendance Gauges */}
        <div className="bg-[#0c132d] rounded-2xl shadow-sm border border-slate-800 p-6 space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Visual Metrics & Diagnostics</h3>
          </div>

          {/* Overall Performance Grade */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>Overall Academic Grade</span>
                <span className="font-semibold font-mono text-slate-300">{student.g1} / 20</span>
              </div>
              <div className="w-full h-2.5 bg-slate-800/80 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                  style={{ width: `${(student.g1 / 20) * 100}%` }} 
                />
              </div>
            </div>
            
            <div className="p-3 bg-[#080d21] border border-slate-800 rounded-lg text-xs flex justify-between items-center text-slate-300">
              <span className="font-medium text-slate-400">Academic Standing:</span>
              <span className={`font-bold rounded-md px-2 py-0.5 text-[10px] tracking-wider font-mono ${
                student.g1 >= 14 
                  ? "text-emerald-400 bg-emerald-950/40 border border-emerald-900/30" 
                  : student.g1 < 10 
                  ? "text-rose-400 bg-rose-950/40 border border-rose-900/30 animate-pulse" 
                  : "text-amber-400 bg-amber-950/40 border border-amber-900/30"
              }`}>
                {student.g1 >= 14 ? "EXCELLENT" : student.g1 >= 10 ? "SATISFACTORY" : "NEEDS IMPROVEMENT"}
              </span>
            </div>
          </div>

          <hr className="border-slate-800" />

          {/* Secondary Visual: Attendance Gaps Gauge */}
          <div className="space-y-3">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Class Attendance Safety Gaps</h4>
            <div className="flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full ${student.absences > 12 ? 'bg-rose-500 animate-ping' : student.absences > 5 ? 'bg-amber-400' : 'bg-emerald-500'}`} />
              <div className="flex-1">
                <div className="flex justify-between text-xs mb-1 font-medium">
                  <span className="text-slate-400 font-medium">Absence Density: {student.absences} lectures missed</span>
                  <span className={`text-[10px] font-mono font-bold uppercase ${student.absences > 12 ? 'text-rose-400' : 'text-slate-500'}`}>
                    {student.absences > 12 ? "CRITICAL RISK" : student.absences > 5 ? "BORDERLINE" : "STABLE ARRIVAL"}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      student.absences > 12 ? 'bg-rose-500' : student.absences > 5 ? 'bg-amber-400' : 'bg-emerald-500'
                    }`} 
                    style={{ width: `${Math.min(100, (student.absences / 32) * 100)}%` }} 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Panel B: Strengths vs Weaknesses list box */}
        <div className="bg-[#0c132d] rounded-2xl shadow-sm border border-slate-800 p-6 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <Award className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Academic Balance Breakdown</h3>
            </div>

            {/* Strengths List (Pros) */}
            <div className="space-y-2.5">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
                <ThumbsUp className="w-3.5 h-3.5" /> Core Advantages
              </h4>
              <div className="grid grid-cols-1 gap-1.5">
                {strengths.map((str, i) => (
                  <div key={i} className="flex gap-2 text-xs text-slate-300 items-start bg-emerald-950/20 p-2 border border-emerald-900/20 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{str}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Weaknesses List (Cons) */}
            <div className="space-y-2.5">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> High Risk Priority Factors
              </h4>
              <div className="grid grid-cols-1 gap-1.5">
                {weaknesses.map((weak, i) => (
                  <div key={i} className="flex gap-2 text-xs text-slate-300 items-start bg-rose-950/20 p-2 border border-rose-900/20 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-rose-450 mt-0.5 shrink-0" />
                    <span>{weak}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 text-[10px] text-slate-500 italic">
            * Early identification of diagnostic risk factors is shown to boost final degree scoring by up to 18%.
          </div>
        </div>
      </div>

      {/* 1.5 Overall Workbook Coursework Cumulative Progress card */}
      <div className="bg-gradient-to-br from-[#0c132d] to-[#080d21] rounded-2xl border border-slate-800 p-6 sm:p-7 space-y-4 animate-fade-in shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-950/60 text-blue-400 border border-blue-900/40 rounded-xl">
              <BookOpenCheck className="w-6 h-6 text-blue-405 text-blue-400" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white font-sans">Overall Subject Workbooks Progress</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Aggregated coursework summary reflecting active subject details and assignment submissions</p>
            </div>
          </div>
          <div className="bg-[#080d21] border border-slate-800 rounded-xl px-4 py-2 text-center shrink-0">
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Workbook Progress</span>
            <p className="text-xl font-bold font-mono text-blue-400">{roundedOverallProgress}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-slate-850 border-slate-800/60">
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5 font-medium">
              <span>Overall Test Average</span>
              <span className="font-semibold text-slate-300 font-mono">{cumulativeTestAverage}% ({completedTestsCount} tests completed)</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${cumulativeTestAverage}%` }} />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5 font-medium">
              <span>Assignment Submission Rate</span>
              <span className="font-semibold text-slate-300 font-mono">{cumulativeAssignmentRate}% ({completedAssignmentsCount}/{totalAssignmentsCount} submitted)</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-300" style={{ width: `${cumulativeAssignmentRate}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Subject Workbooks Selector Redirect Banner */}
      <div className="bg-gradient-to-r from-blue-950/40 to-indigo-950/25 rounded-2xl border border-blue-900/30 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-white font-sans flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-400" />
            <span>Detailed Subject Level Marks & Assignment Loggers</span>
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
            You have configured <span className="text-blue-300 font-semibold">{subjectsList.length} subjects</span> to monitor. Head to your custom workbooks workspace to load exam notes, update test entries, or report assignment submission compliance.
          </p>
        </div>
        <button
          type="button"
          id="open-workbooks-banner-btn"
          onClick={() => {
            const subjectsTabTrigger = document.getElementById("tab-trigger-workbooks");
            if (subjectsTabTrigger) {
              subjectsTabTrigger.click();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="px-4.5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-xl shrink-0 transition-all shadow-md hover:shadow-blue-950/40 flex items-center gap-1.5 cursor-pointer border-0"
        >
          <span>Open Workbooks Workspace</span>
          <ArrowRight className="w-3.5 h-3.5 text-white/90" />
        </button>
      </div>

      {/* 3. Smart Task Assigner Checklist (Interactive work panel) */}
      <div className="bg-[#0c132d] rounded-2xl shadow-sm border border-slate-800 p-6 sm:p-8" id="syllabus-task-assigner">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#080d21] text-blue-405 border border-slate-800 rounded-xl">
              <ListChecks className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white font-sans">Assigned Tasks Workbook</h2>
              <p className="text-sm text-slate-400">Solve assigned activities to improve predictions and secure credits</p>
            </div>
          </div>

          {/* Interactive completion bar */}
          <div className="text-right sm:text-left min-w-[140px] space-y-1 bg-[#080d21] border border-slate-800 p-3 rounded-xl">
            <div className="flex justify-between text-xs font-semibold text-slate-300">
              <span className="text-blue-450 text-blue-400">Completion</span>
              <span>{completedTasks}/{totalTasks} Done</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-350" 
                style={{ width: `${taskProgressPercent}%` }} 
              />
            </div>
          </div>
        </div>

        {/* Checklist Rows */}
        <div className="space-y-3">
          {tasks.map((taskItem, i) => {
            const isChecked = !!checkedTasks[i];
            return (
              <div 
                key={i}
                onClick={() => handleToggleTask(i)}
                className={`flex gap-3.5 p-4 rounded-xl border transition-all duration-200 cursor-pointer select-none items-center ${
                  isChecked 
                    ? "bg-[#080d21]/40 border-slate-850/50 text-slate-500 shadow-inner" 
                    : "bg-[#080d21] border-slate-800 hover:border-slate-700 text-slate-200 shadow-sm"
                }`}
              >
                <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ${
                  isChecked 
                    ? "bg-blue-600 border-blue-600 text-white" 
                    : "border-slate-700 hover:border-blue-500"
                }`}>
                  {isChecked && <svg className="w-3.5 h-3.5 stroke-[3px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                </div>

                {/* Circular indicator count matching Geometric Balance list index */}
                <span className="text-[10px] font-bold font-mono tracking-wider w-6 h-6 bg-[#0c132d] border border-slate-800 text-blue-405 text-blue-400 rounded-full flex items-center justify-center shrink-0">
                  0{i + 1}
                </span>

                <div className="flex-1 text-sm font-medium">
                  <span className={isChecked ? "line-through text-slate-500" : ""}>{taskItem}</span>
                </div>
                <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                  isChecked ? "bg-slate-800 text-slate-400" : "bg-blue-900/40 text-blue-300 border border-blue-800/30"
                }`}>
                  {isChecked ? "Done" : "Pending"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Congratulations Celebration Box */}
        {taskProgressPercent === 100 && totalTasks > 0 && (
          <div className="mt-4 p-4 bg-emerald-950/20 border border-emerald-900/40 rounded-xl flex items-center justify-between text-emerald-300 text-sm font-semibold animate-pulse">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span>Diagnostic targets locked! Study syllabus updated. Outstanding work!</span>
            </div>
          </div>
        )}
      </div>

      {/* 4. Classroom Study Guide Reference */}
      <div className="bg-[#0c132d] rounded-2xl shadow-sm border border-slate-800 p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-4">
          <BookOpenCheck className="w-6 h-6 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Assigned Study Syllabus</h3>
        </div>
        <p className="text-sm text-slate-400 mb-4 leading-relaxed">
          The early warning predictor identifies several core textbooks, slide references, and research fields targeted exactly to your current score tier. Go through these lessons thoroughly:
        </p>
        <div className="p-4 bg-[#080d21] border border-slate-800 rounded-xl text-xs sm:text-sm text-slate-350 font-medium leading-relaxed">
          {studyGuide}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-4 items-center justify-between pt-4 border-t border-slate-800">
          <span className="text-xs text-slate-500 italic">
            Need further planning support? Engage the Interactive Counselor.
          </span>
          <button
            onClick={onOpenChat}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-all shadow-md active:translate-y-0.5"
          >
            <span>Consult Academic AI Counselor</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
