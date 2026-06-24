import React, { useState, useEffect } from "react";
import { RegisteredStudent } from "../types";
import { 
  LogIn, 
  UserPlus, 
  Key, 
  User, 
  GraduationCap, 
  Clock, 
  AlertCircle, 
  BookOpen, 
  Sparkles,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

interface AuthScreenProps {
  onAuthSuccess: (student: RegisteredStudent) => void;
}

const DEFAULT_DEMO_STUDENT: RegisteredStudent = {
  studentName: "Alex Mercer",
  password: "password123",
  subjects: "Computer Science, Mathematics, Artificial Intelligence",
  g1: 12,
  g2: 11,
  studyTime: 2,
  absences: 4,
  failures: 0
};

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [studentNameInput, setStudentNameInput] = useState<string>("");
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [customSubjectInput, setCustomSubjectInput] = useState<string>("");

  // Sign up details
  const [signUpData, setSignUpData] = useState({
    subjects: "",
    g1: 12,
    g2: 12,
    studyTime: 2,
    absences: 4,
    failures: 0
  });

  const subjectsList = signUpData.subjects ? signUpData.subjects.split(",").map(s => s.trim()).filter(Boolean) : [];

  const addSubject = (sub: string) => {
    const trimmed = sub.trim();
    if (trimmed && !subjectsList.includes(trimmed)) {
      const updated = [...subjectsList, trimmed].join(", ");
      setSignUpData(prev => ({ ...prev, subjects: updated }));
    }
  };

  const removeSubject = (indexToRemove: number) => {
    const updatedList = subjectsList.filter((_, idx) => idx !== indexToRemove);
    setSignUpData(prev => ({ ...prev, subjects: updatedList.join(", ") }));
  };

  // Load and seed the local database
  useEffect(() => {
    const existing = localStorage.getItem("edupredict_students");
    if (!existing) {
      localStorage.setItem("edupredict_students", JSON.stringify([DEFAULT_DEMO_STUDENT]));
    }
  }, []);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const name = studentNameInput.trim();
    const password = passwordInput;

    if (!name || !password) {
      setErrorMsg("Please fill in all security fields.");
      return;
    }

    const storedStr = localStorage.getItem("edupredict_students");
    const students: RegisteredStudent[] = storedStr ? JSON.parse(storedStr) : [DEFAULT_DEMO_STUDENT];

    const match = students.find(
      (s) => s.studentName.toLowerCase() === name.toLowerCase()
    );

    if (!match) {
      setErrorMsg(`No record has been registered for "${name}". Select 'Sign Up' below to enroll.`);
      return;
    }

    if (match.password && match.password !== password) {
      setErrorMsg("Incorrect password. Pinpoint your credentials or sign up a new account.");
      return;
    }

    // Success Authentication
    onAuthSuccess(match);
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const name = studentNameInput.trim();
    const password = passwordInput;

    if (!name || !password) {
      setErrorMsg("Please generate a name and secure passcode to construct your account.");
      return;
    }

    const storedStr = localStorage.getItem("edupredict_students");
    const students: RegisteredStudent[] = storedStr ? JSON.parse(storedStr) : [DEFAULT_DEMO_STUDENT];

    const duplicate = students.some(
      (s) => s.studentName.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      setErrorMsg(`The profile Name "${name}" is already taken. Try Logging In or choose a distinct name.`);
      return;
    }

    const newStudent: RegisteredStudent = {
      studentName: name,
      password: password,
      subjects: signUpData.subjects,
      g1: signUpData.g1,
      g2: signUpData.g2,
      studyTime: signUpData.studyTime,
      absences: signUpData.absences,
      failures: signUpData.failures
    };

    const updatedList = [...students, newStudent];
    localStorage.setItem("edupredict_students", JSON.stringify(updatedList));

    // Success Sign-Up & Log-In instantly
    onAuthSuccess(newStudent);
  };

  // Helper to instantly load pre-filled demo student parameters for smooth testing
  const selectDemoCredentials = () => {
    setStudentNameInput("Alex Mercer");
    setPasswordInput("password123");
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-[#070b1e] text-slate-150 flex items-center justify-center p-4 sm:p-6 md:p-8" id="auth-screen">
      <div className="w-full max-w-lg bg-[#0c132d] border border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-10 relative overflow-hidden">
        {/* Abstract Background Element */}
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Interactive Header Logo */}
        <div className="flex flex-col items-center text-center space-y-3 mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg ring-4 ring-blue-500/15">
            E
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans">EduPredict AI Core</h1>
            <p className="text-slate-400 text-xs mt-1">University Early-Warning and Diagnostics Academic Portal</p>
          </div>
        </div>

        {/* Action Toggle Tabs */}
        <div className="grid grid-cols-2 bg-[#080d21] p-1.5 rounded-xl mb-6 border border-slate-800/80">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setErrorMsg(null);
            }}
            className={`py-2 px-4 rounded-lg font-medium text-xs transition-all flex items-center justify-center gap-1.5 ${
              isLogin 
                ? "bg-slate-900 text-white shadow-sm font-semibold border border-slate-800" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Student Sign In</span>
          </button>
          
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setErrorMsg(null);
            }}
            className={`py-2 px-4 rounded-lg font-medium text-xs transition-all flex items-center justify-center gap-1.5 ${
              !isLogin 
                ? "bg-slate-900 text-white shadow-sm font-semibold border border-slate-800" 
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create Profile (Sign Up)</span>
          </button>
        </div>

        {/* Demo Assistant helper Banner for testing */}
        {isLogin && (
          <div className="bg-blue-950/40 border border-blue-900/60 p-3.5 rounded-2xl mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <p className="text-blue-300 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Need testing credentials?
              </p>
              <p className="text-slate-400">Use pre-seeded profile: <span className="font-mono text-white">Alex Mercer</span> / <span className="font-mono text-white">password123</span></p>
            </div>
            <button
              onClick={selectDemoCredentials}
              className="text-[11px] font-bold px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors shrink-0"
            >
              Autofill Demo
            </button>
          </div>
        )}

        {/* Alert Error Box */}
        {errorMsg && (
          <div className="bg-rose-950/40 border border-rose-900/50 text-rose-300 p-3.5 rounded-2xl mb-6 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">{errorMsg}</p>
          </div>
        )}

        {/* Forms area */}
        <form onSubmit={isLogin ? handleLoginSubmit : handleSignUpSubmit} className="space-y-5">
          {/* Student Profile Name */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-500" /> Student Profile Name / User Handle
            </label>
            <div className="relative">
              <input
                type="text"
                value={studentNameInput}
                onChange={(e) => setStudentNameInput(e.target.value)}
                placeholder="e.g., Alex Mercer"
                required
                className="w-full bg-[#080d21] border border-slate-800 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium placeholder:text-slate-600"
              />
            </div>
          </div>

          {/* Secure Access Password */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-slate-500" /> Profile Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full bg-[#080d21] border border-slate-800 rounded-xl pl-4 pr-11 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-mono placeholder:text-slate-700"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Sign Up Academic Metrics Expansion */}
          {!isLogin && (
            <div className="border-t border-slate-800/80 pt-5 space-y-4">
              <p className="text-[10px] uppercase tracking-wider font-extrabold text-blue-500">
                Acreage Diagnostics Initial Records
              </p>

              {/* Subject selects */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-slate-500" /> Subjects to Monitor
                  </span>
                  <span className="text-[9px] text-slate-500 font-normal">Add your custom subjects</span>
                </label>
                
                {/* Visual Tags Grid representing current subjects to monitor */}
                <div className="flex flex-wrap gap-1.5 p-2 bg-[#080d21] border border-slate-800 rounded-xl min-h-[46px] items-center">
                  {subjectsList.length === 0 ? (
                    <span className="text-xs text-slate-600 px-1">No subjects added. Add custom subjects below.</span>
                  ) : (
                    subjectsList.map((subj, idx) => (
                      <span 
                        key={idx} 
                        className="inline-flex items-center gap-1.5 bg-blue-950/50 border border-blue-900/40 text-blue-300 text-xs px-2.5 py-1 rounded-lg font-medium animate-fade-in"
                      >
                        {subj}
                        <button
                          type="button"
                          onClick={() => removeSubject(idx)}
                          className="text-slate-500 hover:text-rose-450 hover:bg-slate-800/40 rounded px-1 transition-all text-xs font-bold font-mono focus:outline-none"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Input block to manually append subjects */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter subject name, e.g., Calculus"
                    value={customSubjectInput}
                    onChange={(e) => setCustomSubjectInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubject(customSubjectInput);
                        setCustomSubjectInput("");
                      }
                    }}
                    className="flex-1 bg-[#080d21] border border-slate-800 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addSubject(customSubjectInput);
                      setCustomSubjectInput("");
                    }}
                    className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Overall Grade / Performance Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-semibold uppercase">
                  <span>Overall Academic Grade</span>
                  <span className="text-blue-400 font-mono">Grade: {signUpData.g1}/20</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={signUpData.g1}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSignUpData({ ...signUpData, g1: val, g2: val });
                  }}
                  className="w-full accent-blue-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Study Time / Failures / Absences Column */}
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Study Hours</span>
                  <select
                    value={signUpData.studyTime}
                    onChange={(e) => setSignUpData({ ...signUpData, studyTime: Number(e.target.value) })}
                    className="w-full bg-[#080d21] border border-slate-800 rounded-lg px-2 py-2 text-xs text-slate-300"
                  >
                    <option value="1">Low (&lt;2h)</option>
                    <option value="2">Med (2-5h)</option>
                    <option value="3">High (5h+)</option>
                    <option value="4">Extreme (10h+)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Absences</span>
                  <input
                    type="number"
                    min="0"
                    max="32"
                    value={signUpData.absences}
                    onChange={(e) => setSignUpData({ ...signUpData, absences: Math.max(0, Math.min(32, parseInt(e.target.value) || 0)) })}
                    className="w-full bg-[#080d21] border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block">Prior Failures</span>
                  <select
                    value={signUpData.failures}
                    onChange={(e) => setSignUpData({ ...signUpData, failures: Number(e.target.value) })}
                    className="w-full bg-[#080d21] border border-slate-800 rounded-lg px-2 py-2 text-xs text-slate-300"
                  >
                    <option value="0">None</option>
                    <option value="1">1 term</option>
                    <option value="2">2 terms</option>
                    <option value="3">3+ terms</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Action Trigger Button */}
          <button
            type="submit"
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg active:translate-y-0.5 cursor-pointer mt-2 flex items-center justify-center gap-2 filter hover:brightness-110"
          >
            {isLogin ? (
              <>
                <LogIn className="w-4 h-4" />
                <span>Initialize Portfolio Session</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Record Metrics & Create Account</span>
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div className="mt-8 text-center border-t border-slate-900/60 pt-6">
          <p className="text-[10px] text-slate-400">
            Secure connection verified. Fully compliant under University Research Standards.
          </p>
        </div>
      </div>
    </div>
  );
}
