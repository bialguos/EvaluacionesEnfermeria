import { useState, useEffect } from 'react';
import './App.css';
import PatientHeader from './components/PatientHeader';
import EvaluationsList from './components/EvaluationsList';
import EvaluationTypeModal from './components/EvaluationTypeModal';
import SurgicalShortForm from './components/SurgicalShortForm';
import CMAEvaluationForm from './components/CMAEvaluationForm';
import type { NursingEvaluation, EvaluationType, SurgicalShortEvaluation, CMAEvaluation } from './types/evaluation';

function App() {
  const [evaluations, setEvaluations] = useState<NursingEvaluation[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [selectedEvaluationType, setSelectedEvaluationType] = useState<EvaluationType | null>(null);
  const [editingEvaluation, setEditingEvaluation] = useState<NursingEvaluation | undefined>(undefined);

  // Cargar evaluaciones del localStorage al iniciar
  useEffect(() => {
    const savedEvaluations = localStorage.getItem('nursingEvaluations');
    if (savedEvaluations) {
      setEvaluations(JSON.parse(savedEvaluations));
    }
  }, []);

  // Guardar evaluaciones en localStorage cuando cambien
  useEffect(() => {
    if (evaluations.length > 0) {
      localStorage.setItem('nursingEvaluations', JSON.stringify(evaluations));
    }
  }, [evaluations]);

  const handleNewEvaluation = () => {
    setIsModalOpen(true);
  };

  const handleSelectEvaluationType = (type: EvaluationType) => {
    setSelectedEvaluationType(type);
    setIsModalOpen(false);
    setEditingEvaluation(undefined);
    setIsFormVisible(true);
  };

  const handleEditEvaluation = (evaluation: NursingEvaluation) => {
    setSelectedEvaluationType(evaluation.evaluationType);
    setEditingEvaluation(evaluation);
    setIsFormVisible(true);
  };

  const handleDeleteEvaluation = (id: string) => {
    setEvaluations(evals => evals.filter(e => e.id !== id));
  };

  const handleSaveEvaluation = (evaluation: NursingEvaluation) => {
    if (editingEvaluation) {
      // Actualizar evaluación existente
      setEvaluations(evals => evals.map(e => e.id === evaluation.id ? evaluation : e));
    } else {
      // Añadir nueva evaluación
      setEvaluations(evals => [evaluation, ...evals]);
    }
    setIsFormVisible(false);
    setEditingEvaluation(undefined);
    setSelectedEvaluationType(null);
  };

  const handleCancelForm = () => {
    setIsFormVisible(false);
    setEditingEvaluation(undefined);
    setSelectedEvaluationType(null);
  };

  const renderForm = () => {
    switch (selectedEvaluationType) {
      case 'surgical_short':
        return (
          <SurgicalShortForm
            initialData={editingEvaluation as SurgicalShortEvaluation | undefined}
            onSave={handleSaveEvaluation}
            onCancel={handleCancelForm}
          />
        );
      case 'cma':
        return (
          <CMAEvaluationForm
            initialData={editingEvaluation as CMAEvaluation | undefined}
            onSave={handleSaveEvaluation}
            onCancel={handleCancelForm}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {!isFormVisible && <PatientHeader />}

      <main>
        {!isFormVisible ? (
          <div className="records-section">
            <div className="section-header">
              <h2>Evaluaciones de Enfermería</h2>
              <button className="new-record-button" onClick={handleNewEvaluation}>
                Nueva Evaluación
              </button>
            </div>
            <EvaluationsList
              evaluations={evaluations}
              onEdit={handleEditEvaluation}
              onDelete={handleDeleteEvaluation}
            />
          </div>
        ) : (
          <div className="form-section-container">
            {renderForm()}
          </div>
        )}
      </main>

      <EvaluationTypeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleSelectEvaluationType}
      />
    </div>
  );
}

export default App;
