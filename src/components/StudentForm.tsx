import React, { useState } from "react";
import { StudentInput } from "../types";
import { GraduationCap, User, BookOpen, Clock, AlertCircle, Sparkles, Sliders } from "lucide-react";

interface StudentFormProps {
  onSubmit: (data: StudentInput) => void;
  isLoading: boolean;
  initialData?: StudentInput | null;
}

export default function StudentForm({ onSubmit, isLoading, initialData }: StudentFormProps) {
  const [formData, setFormData] = useState<StudentInput>(() => {
    if (initialData) {
      return { ...initialData };
    }
    return {
      studentName: "",
      g1: 12,
      g2: 11,
      studyTime: 2,
      absences: 4,
      failures: 0,
      subjects: ""
    };
  });

  React.useEffect(() => {
    if (initialData) {
      setFormData({ ...initialData });
    }
  }, [initialData]);

  const [customSubjectInput, setCustomSubjectInput] = useState<string>("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === "studentName" || name === "subjects" ? value : Number(value)
    }));
  };

  const subjectsList = formData.subjects ? formData.subjects.split(",").map(s => s.trim()).filter(Boolean) : [];

  const addSubject = (sub: string) => {
    const trimmed = sub.trim();
    if (trimmed && !subjectsList.includes(trimmed)) {
      const updated = [...subjectsList, trimmed].join(", ");
      setFormData(prev => ({ ...prev, subjects: updated }));
    }
  };

  const removeSubject = (indexToRemove: number) => {
    const updatedList = subjectsList.filter((_, idx) => idx !== indexToRemove);
    setFormData(prev => ({ ...prev, subjects: updatedList.join(", ") }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="bg-[#0c132d] rounded-2xl shadow-sm border border-slate-800 p-6 sm:p-8" id="student-form-container">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-[#080d21] text-blue-400 rounded-xl border border-slate-800">
          <Sliders className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-white">Academic Diagnostics</h2>
          <p className="text-sm text-slate-400">Provide records to run the early warning success predictor</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name Field */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
            <User className="w-4 h-4 text-slate-400" /> Student Profile Name
          </label>
          <input
            type="text"
            name="studentName"
            value={formData.studentName}
            onChange={handleChange}
            placeholder="e.g., Alex Mercer"
            required
            className="w-full px-4 py-3 bg-[#080d21] border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-[#0c132d] transition-all text-sm font-medium"
          />
        </div>

        {/* Subjects of Interest */}
        <div className="space-y-3">
          <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-slate-400" /> Subjects to Monitor
            </span>
            <span className="text-[9px] text-slate-500 font-normal">Add custom subjects manually</span>
          </label>
          
          <div className="flex flex-wrap gap-1.5 p-3 bg-[#080d21] border border-slate-800 rounded-xl min-h-[46px] items-center">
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
                    className="text-slate-500 hover:text-rose-450 hover:bg-slate-850/40 rounded px-1 transition-all text-xs font-bold font-mono focus:outline-none"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g., Mathematics, Computer Networks"
              value={customSubjectInput}
              onChange={(e) => setCustomSubjectInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSubject(customSubjectInput);
                  setCustomSubjectInput("");
                }
              }}
              className="flex-1 px-4 py-2.5 bg-[#080d21] border border-slate-800 rounded-xl text-white placeholder:text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs"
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

        {/* Grades Row G1 & G2 replaced by single Overall Academic Grade */}
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-blue-500" /> Overall Academic Grade
              </label>
              <span className="text-blue-300 font-mono text-xs font-semibold px-2 py-0.5 bg-blue-950/40 text-blue-400 border border-blue-900/40 rounded">
                Grade: {formData.g1}/20
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Academic performance standard level (0 to 20)</p>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={formData.g1}
              onChange={(e) => {
                const val = Number(e.target.value);
                setFormData(prev => ({
                  ...prev,
                  g1: val,
                  g2: val
                }));
              }}
              className="w-full accent-blue-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 px-1 font-mono">
              <span>0 (Fail)</span>
              <span>10 (Pass)</span>
              <span>20 (Excellent)</span>
            </div>
          </div>
        </div>

        {/* Study Habits and Failures */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Study Time Category selection */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400" /> Weekly Self-Study Time
            </label>
            <select
              name="studyTime"
              value={formData.studyTime}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#080d21] border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-[#0c132d] transition-all text-sm font-medium"
            >
              <option value="1" className="bg-[#0c132d] text-white">Low (&lt; 2 hours / week)</option>
              <option value="2" className="bg-[#0c132d] text-white">Medium (2 - 5 hours / week)</option>
              <option value="3" className="bg-[#0c132d] text-white">High (5 - 10 hours / week)</option>
              <option value="4" className="bg-[#0c132d] text-white">Very High (&gt; 10 hours / week)</option>
            </select>
          </div>

          {/* Historical course failures */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-slate-400" /> Historical Failures
            </label>
            <select
              name="failures"
              value={formData.failures}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#080d21] border border-slate-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-[#0c132d] transition-all text-sm font-medium"
            >
              <option value="0" className="bg-[#0c132d] text-white">No prior course failures</option>
              <option value="1" className="bg-[#0c132d] text-white">1 prior course failure</option>
              <option value="2" className="bg-[#0c132d] text-white">2 prior course failures</option>
              <option value="3" className="bg-[#0c132d] text-white">3 or more course failures</option>
            </select>
          </div>
        </div>

        {/* Absences count */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
              Absence Days Count (Semester)
            </label>
            <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${
              formData.absences > 12 
                ? "bg-rose-950/60 text-rose-300 border-rose-900/40" 
                : formData.absences > 5 
                ? "bg-amber-950/60 text-amber-300 border-amber-900/40" 
                : "bg-emerald-950/60 text-emerald-300 border-emerald-900/40"
            }`}>
              {formData.absences} days missed
            </span>
          </div>
          <p className="text-[11px] text-slate-500">Regular attendance drives subject consistency and midterm marks</p>
          <input
            type="range"
            name="absences"
            min="0"
            max="32"
            step="1"
            value={formData.absences}
            onChange={handleChange}
            className="w-full accent-blue-500 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 px-1 font-mono">
            <span>0 (Perfect Attendance)</span>
            <span>12 (Warning Bound)</span>
            <span>32 (Severe Risk)</span>
          </div>
        </div>

        {/* Submit diagnostics button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full relative flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-sm transition-all shadow-md active:translate-y-0.5 cursor-pointer overflow-hidden group focus:outline-none"
          id="analyse-trigger"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Consulting AI Predictor...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-blue-200 transition-transform duration-300 group-hover:scale-110" />
              <span>Forecast Academic Success</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
