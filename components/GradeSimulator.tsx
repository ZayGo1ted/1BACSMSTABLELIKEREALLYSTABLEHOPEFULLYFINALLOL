
import React, { useState, useEffect } from 'react';
import { Subject } from '../types';
import { useAuth } from '../AuthContext';
import { Calculator, Target, Plus, Minus, TrendingUp } from 'lucide-react';

interface Props {
  subjects: Subject[];
}

interface GradeState {
  [subjectId: string]: { marks: string[]; count: number; };
}

const GradeSimulator: React.FC<Props> = ({ subjects }) => {
  const { t, lang } = useAuth();
  const [grades, setGrades] = useState<GradeState>(() => {
    const saved = localStorage.getItem('sm_grade_simulator_v2');
    if (saved) return JSON.parse(saved);
    const initial: GradeState = {};
    subjects.forEach(s => { initial[s.id] = { marks: ['', '', '', ''], count: 2 }; });
    return initial;
  });
  const [targetGoal, setTargetGoal] = useState<number>(16);

  useEffect(() => { localStorage.setItem('sm_grade_simulator_v2', JSON.stringify(grades)); }, [grades]);

  const updateMark = (subjectId: string, index: number, value: string) => {
    setGrades(prev => ({ ...prev, [subjectId]: { ...prev[subjectId], marks: prev[subjectId].marks.map((m, i) => i === index ? value : m) } }));
  };

  const calculateGlobalAvg = () => {
    let totalPoints = 0, totalCoeffs = 0;
    subjects.forEach(s => {
      const marks = grades[s.id].marks.slice(0, grades[s.id].count).map(m => parseFloat(m)).filter(m => !isNaN(m));
      if (marks.length) { totalPoints += (marks.reduce((a, b) => a + b, 0) / marks.length) * s.coefficient; totalCoeffs += s.coefficient; }
    });
    return totalCoeffs ? totalPoints / totalCoeffs : 0;
  };

  return (
    <div className="space-y-6 pb-32">
      <div className="sticky top-0 bg-white/80 backdrop-blur-xl border-b p-4 flex justify-between items-center">
        <div className="flex items-center gap-4"><div className="bg-indigo-600 p-3 rounded-2xl text-white"><Calculator size={24}/></div><div><h2 className="text-[10px] font-black text-slate-400 uppercase">{t('sim_avg')}</h2><span className="text-3xl font-black text-indigo-600">{calculateGlobalAvg().toFixed(2)}</span></div></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {subjects.map(subject => (
            <div key={subject.id} className="bg-white p-5 rounded-[2rem] border shadow-sm">
                <div className={`p-4 rounded-xl text-white mb-4 ${subject.color}`}><h3 className="font-black text-sm">{subject.name[lang]}</h3></div>
                <div className="grid grid-cols-4 gap-2">
                    {grades[subject.id].marks.slice(0, grades[subject.id].count).map((m, i) => <input key={i} value={m} onChange={e => updateMark(subject.id, i, e.target.value)} className="bg-slate-50 border rounded-xl py-2 text-center font-black"/>)}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default GradeSimulator;
