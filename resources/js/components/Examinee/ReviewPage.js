import React, { useState } from 'react';
import { Button, Typography, Modal, message } from 'antd';
import '../../../sass/Examinee/ReviewPage.scss';
import '../../../sass/Examinee/ExamSelectionModal.scss';

const { Title } = Typography;

const ReviewPage = ({ subject, questions, answers, onEdit, onProceed: originalOnProceed, timeLeft, formatTime }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [completedSubjects, setCompletedSubjects] = useState([subject]); // Track completed subjects

  // Determine next subject based on completed subjects
  const availableSubjects = ['English', 'Math', 'Science'].filter(s => !completedSubjects.includes(s));
  const nextSubject = availableSubjects.length === 1 ? availableSubjects[0] : null;

  const unansweredCount = answers.filter(answer => answer === null).length;

  const handleProceed = () => {
    if (completedSubjects.length === 3) {
      message.error('All subjects have been completed');
      return;
    }
    if (nextSubject) {
      setCompletedSubjects([...completedSubjects, nextSubject]);
      originalOnProceed(); // Proceed directly to the next subject
      message.success(`Exam started for ${nextSubject}`);
    } else {
      setIsModalOpen(true); // Show modal if more than one option remains
    }
  };

  const handleSubjectSelect = (subject) => {
    setSelectedSubject(subject);
  };

  const handleConfirm = () => {
    if (!selectedSubject) {
      message.error('Please select a subject');
      return;
    }
    setCompletedSubjects([...completedSubjects, selectedSubject]);
    originalOnProceed(); // Call original proceed logic with new subject
    message.success(`Exam started for ${selectedSubject}`);
    setIsModalOpen(false);
    setSelectedSubject(null);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setSelectedSubject(null);
  };

  return (
    <div className="review-page">
      <header className="exam-header">
        <div className="header-left">
          <img src="/logo.svg" alt="FSUU Logo" className="exam-logo" />
          <Title level={2} className="exam-title">
            FATHER SATURNINO URIOS UNIVERSITY
          </Title>
        </div>
      </header>
      <div className="review-content">
        {timeLeft !== null && (
          <div className="time-remaining">Time Remaining: {formatTime(timeLeft)}</div>
        )}
        <div className="subject-box">
          <Title level={2} className="subject-title-box">{subject.toUpperCase()}</Title>
        </div>
        {unansweredCount > 0 && (
          <div className="warning-message">
            <span className="warning-icon">⚠️</span>
            You have left {unansweredCount} question{unansweredCount > 1 ? 's' : ''} unanswered
          </div>
        )}
        <div className="review-table-card">
          {questions.map((question, index) => (
            <div key={index} className="review-row">
              <div className="review-question">
                <span className="question-number">QUESTION {index + 1}. </span>
                <span className="question-text">{question.question}</span>
                <div className="answer-section">
                  {answers[index] !== null ? (
                    <span className="answer-text">
                      Answer: <strong>{question.type === 'Multiple Choice' ? question.choices[answers[index]] : answers[index]}</strong>
                    </span>
                  ) : (
                    <span className="warning-icon">⚠️ Unanswered</span>
                  )}
                </div>
              </div>
              <Button className="edit-button" onClick={() => onEdit(index)}>
                Edit
              </Button>
            </div>
          ))}
        </div>
        <div className="review-navigation">
          <Button onClick={() => onEdit(0)} className="nav-button back">Back</Button>
          <Button onClick={handleProceed} className="nav-button proceed">Proceed to Next Subject</Button>
        </div>
      </div>
      <Modal
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
        className="exam-selection-modal"
      >
        <div className="subject-card">
          <Title level={3} className="modal-title">Select Your Subject</Title>
          <span className="modal-instruction-text">
            Select a subject to begin. Each subject is limited to 40 minutes, with one subject at a time.
          </span>
          <div className="subject-selection">
            {availableSubjects.map((subject) => (
              <Button
                key={subject}
                className={`subject-option ${selectedSubject === subject ? 'selected' : ''}`}
                onClick={() => handleSubjectSelect(subject)}
                disabled={completedSubjects.includes(subject)}
              >
                <span className="option-text">{subject}</span>
              </Button>
            ))}
          </div>
          <div className="modal-footer-buttons">
            <Button onClick={handleCancel} className="modal-cancel-button">
              Cancel
            </Button>
            <Button onClick={handleConfirm} className="modal-confirm-button">
              Confirm
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ReviewPage;