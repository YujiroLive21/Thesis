import React, { useState, useEffect } from 'react';
import { Button, Progress, Typography } from 'antd';
import '../../../sass/Examinee/ExamPage.scss';

const { Title } = Typography;

const ExamPage = () => {
  const questions = [
    { question: 'What is the synonym of the word "Small"?', choices: ['Large', 'Small', 'Thin', 'Long'], answer: null },
    { question: 'What is 5 + 7?', choices: ['10', '11', '12', '13'], answer: null },
    { question: 'Which planet is known as the Red Planet?', choices: ['Earth', 'Mars', 'Jupiter', 'Venus'], answer: null },
    { question: 'Which is the capital of France?', choices: ['Paris', 'London', 'Berlin', 'Madrid'], answer: null },
    { question: 'Which gas do humans need to breathe?', choices: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'], answer: null },
  ];

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState(Array(questions.length).fill(null));
  const [timeLeft, setTimeLeft] = useState(40 * 60);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleChoiceSelect = (choiceIndex) => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestionIndex] = choiceIndex;
    setAnswers(updatedAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="exam-page">
      <header className="exam-header" style={{ backgroundColor: '#001B60', color: '#fff' }}>
        <div className="header-left">
          <img src="/logo.svg" alt="FSUU Logo" className="exam-logo" />
          <Title level={2} className="exam-title">
            FATHER SATURNINO URIOS UNIVERSITY
          </Title>
        </div>
        <div className="header-right"></div>
      </header>
      <div className="time-remaining">Time Remaining: {formatTime(timeLeft)}</div>
      <div className="exam-content">
        <Title level={1} className="subject-title">ENGLISH</Title>
        <Progress percent={progressPercent} showInfo={false} strokeColor="#001B60" className="progress-bar" />
        <div className="question-card">
          <p className="question-number">Question {currentQuestionIndex + 1}</p>
          <p className="question-text">{questions[currentQuestionIndex].question}</p>
          <div className="choices">
            {questions[currentQuestionIndex].choices.map((choice, index) => (
              <div
                key={index}
                className={`choice ${answers[currentQuestionIndex] === index ? 'selected' : ''}`}
                onClick={() => handleChoiceSelect(index)}
              >
                <div className="choice-left"></div>
                <div className="choice-text">{choice}</div>
                <div className="choice-circle">
                  {answers[currentQuestionIndex] === index && <div className="circle-filled"></div>}
                </div>
              </div>
            ))}
          </div>
          <div className="exam-navigation">
            <Button className="nav-button prev" onClick={handlePrevious} disabled={currentQuestionIndex === 0}>
              ← Previous
            </Button>
            <Button className="nav-button next" onClick={handleNext} disabled={currentQuestionIndex === questions.length - 1}>
              Next →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExamPage;