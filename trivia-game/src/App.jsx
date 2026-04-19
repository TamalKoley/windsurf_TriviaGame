import React, { useState, useEffect } from 'react';
import questionsData from './questions.json';
import './App.css';

function App() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [highScores, setHighScores] = useState([]);
  const [playerName, setPlayerName] = useState('');
  const [gameState, setGameState] = useState('start'); // start, playing, gameOver
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  useEffect(() => {
    setQuestions(questionsData);
    loadHighScores();
  }, []);

  const loadHighScores = () => {
    const saved = localStorage.getItem('triviaHighScores');
    if (saved) {
      setHighScores(JSON.parse(saved));
    }
  };

  const saveHighScore = (name, finalScore) => {
    const newScore = {
      name: name,
      score: finalScore,
      date: new Date().toLocaleDateString()
    };
    
    const updatedScores = [...highScores, newScore]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Keep top 10 scores
    
    setHighScores(updatedScores);
    localStorage.setItem('triviaHighScores', JSON.stringify(updatedScores));
  };

  const startGame = () => {
    if (!playerName.trim()) {
      alert('Please enter your name!');
      return;
    }
    setGameState('playing');
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  const handleAnswer = (answerIndex) => {
    if (showResult) return;
    
    setSelectedAnswer(answerIndex);
    const correct = answerIndex === questions[currentQuestion].correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      endGame();
    }
  };

  const endGame = () => {
    saveHighScore(playerName, score);
    setGameState('gameOver');
  };

  const resetGame = () => {
    setGameState('start');
    setPlayerName('');
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowResult(false);
  };

  if (gameState === 'start') {
    return (
      <div className="container">
        <div className="card">
          <h1>🎯 Fun Trivia Game</h1>
          <p>Test your knowledge with our exciting trivia questions!</p>
          <div className="input-group">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="name-input"
            />
          </div>
          <button onClick={startGame} className="btn btn-primary">
            Start Game
          </button>
          
          {highScores.length > 0 && (
            <div className="high-scores">
              <h3>🏆 High Scores</h3>
              <ul>
                {highScores.slice(0, 5).map((score, index) => (
                  <li key={index}>
                    {index + 1}. {score.name} - {score.score} points
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    const question = questions[currentQuestion];
    
    return (
      <div className="container">
        <div className="card">
          <div className="game-header">
            <div className="progress">
              Question {currentQuestion + 1} of {questions.length}
            </div>
            <div className="score">Score: {score}</div>
          </div>
          
          <div className="question-container">
            <h2>{question.question}</h2>
            <div className="options">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  className={`option-btn ${
                    selectedAnswer === index
                      ? isCorrect
                        ? 'correct'
                        : 'incorrect'
                      : ''
                  } ${showResult && index === question.correctAnswer ? 'correct' : ''}`}
                  disabled={showResult}
                >
                  {option}
                </button>
              ))}
            </div>
            
            {showResult && (
              <div className="result">
                <p className={isCorrect ? 'correct-text' : 'incorrect-text'}>
                  {isCorrect ? '✅ Correct!' : '❌ Incorrect!'}
                </p>
                <button onClick={nextQuestion} className="btn btn-secondary">
                  {currentQuestion < questions.length - 1 ? 'Next Question' : 'See Results'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'gameOver') {
    const percentage = Math.round((score / questions.length) * 100);
    
    return (
      <div className="container">
        <div className="card">
          <h1>🎉 Game Over!</h1>
          <div className="final-score">
            <h2>{playerName}</h2>
            <p>Your Score: {score} out of {questions.length}</p>
            <p>Accuracy: {percentage}%</p>
          </div>
          
          <div className="high-scores">
            <h3>🏆 High Scores</h3>
            <ul>
              {highScores.map((score, index) => (
                <li key={index} className={score.name === playerName && score.score === score.score ? 'current-player' : ''}>
                  {index + 1}. {score.name} - {score.score} points ({score.date})
                </li>
              ))}
            </ul>
          </div>
          
          <button onClick={resetGame} className="btn btn-primary">
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default App;
