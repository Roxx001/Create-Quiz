import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css"; // create a simple CSS file for styling

// Axios instance
const API = axios.create({
  baseURL: "http://localhost:8080/api",
});

function App() {
  const [page, setPage] = useState("register"); // register | login | dashboard | quiz | result
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    role: "STUDENT",
  });
  const [token, setToken] = useState("");
  const [allQuizzes, setAllQuizzes] = useState([]);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [score, setScore] = useState(null);

  // Fetch all quizzes for dashboard
  const fetchQuizzes = async () => {
    try {
      const res = await API.get("/quizzes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllQuizzes(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // ------------------ Auth ------------------
  const handleRegister = async () => {
    try {
      await API.post("/auth/register", form);
      alert("Registered! Please login.");
      setPage("login");
    } catch (err) {
      console.error(err);
      alert("Registration failed");
    }
  };

  const handleLogin = async () => {
    try {
      const res = await API.post("/auth/login", {
        username: form.username,
        password: form.password,
      });
      setToken(res.data.token);
      alert("Login success!");
      setPage("dashboard");
      fetchQuizzes();
    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  // ------------------ Quiz CRUD ------------------
  const handleAddQuestion = () => {
    setQuizQuestions([
      ...quizQuestions,
      { text: "", options: ["", "", "", ""], answer: "" },
    ]);
  };

  const handleCreateQuiz = async () => {
    try {
      const res = await API.post(
        "/quizzes",
        { title: quizTitle, questions: quizQuestions },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Quiz created with ID: " + res.data.id);
      setQuizTitle("");
      setQuizQuestions([]);
      fetchQuizzes();
    } catch (err) {
      console.error(err);
      alert("Quiz creation failed");
    }
  };

  const handleDeleteQuiz = async (id) => {
    try {
      await API.delete(`/quizzes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchQuizzes();
    } catch (err) {
      console.error(err);
      alert("Delete failed");
    }
  };


  // ------------------ Submit Quiz ------------------
  const handleSubmitQuiz = async () => {

    alert("Submited Successfully: " );

      setPage("dashboard");



}

  // ------------------ Pages ------------------
  if (page === "register") {
    return (
      <div className="container">
        <h2>Register</h2>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="STUDENT">STUDENT</option>
          <option value="INSTRUCTOR">INSTRUCTOR</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <button onClick={handleRegister}>Register</button>
        <p>
          Already have an account?{" "}
          <button onClick={() => setPage("login")}>Login</button>
        </p>
      </div>
    );
  }

  if (page === "login") {
    return (
      <div className="container">
        <h2>Login</h2>
        <input
          placeholder="Username"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <button onClick={handleLogin}>Login</button>
      </div>
    );
  }

  if (page === "dashboard") {
    return (
      <div className="container">
        <h2>Dashboard</h2>

        <h3>Create Quiz</h3>
        <input
          placeholder="Quiz Title"
          value={quizTitle}
          onChange={(e) => setQuizTitle(e.target.value)}
        />
        {quizQuestions.map((q, i) => (
          <div key={i} className="question-card">
            <input
              placeholder="Question Text"
              value={q.text}
              onChange={(e) => {
                const newQs = [...quizQuestions];
                newQs[i].text = e.target.value;
                setQuizQuestions(newQs);
              }}
            />
            {q.options.map((opt, j) => (
              <input
                key={j}
                placeholder={`Option ${j + 1}`}
                value={opt}
                onChange={(e) => {
                  const newQs = [...quizQuestions];
                  newQs[i].options[j] = e.target.value;
                  setQuizQuestions(newQs);
                }}
              />
            ))}
            <select
              value={q.answer}
              onChange={(e) => {
                const newQs = [...quizQuestions];
                newQs[i].answer = e.target.value;
                setQuizQuestions(newQs);
              }}
            >
              {q.options.map((opt, j) => (
                <option key={j} value={opt}>
                  {opt || `Option ${j + 1}`}
                </option>
              ))}
            </select>
          </div>
        ))}
        <button onClick={handleAddQuestion}>Add Question</button>
        <button onClick={handleCreateQuiz}>Save Quiz</button>

        <h3>Available Quizzes</h3>
        {allQuizzes.map((q) => (
          <div key={q.id} className="quiz-card">
            <span>{q.title}</span>
            <button onClick={() => handleDeleteQuiz(q.id)}>Delete</button>
          </div>
        ))}
      </div>
    );
  }

  if (page === "quiz" && selectedQuiz) {
    return (
      <div className="container">
        <h2>{selectedQuiz.title}</h2>
        {selectedQuiz.questions.map((q, i) => (
          <div key={i} className="question-card">
            <p>{q.text}</p>
            {q.options.map((opt, j) => (
              <label key={j}>
                <input
                  type="radio"
                  name={`q-${i}`}
                  value={opt}
                  checked={answers.find(a => a.questionId === q.id)?.answer === opt}
                  onChange={() => {
                    const newAns = [...answers];
                    const idx = newAns.findIndex(a => a.questionId === q.id);
                    if (idx >= 0) newAns[idx].answer = opt;
                    else newAns.push({ questionId: q.id, answer: opt });
                    setAnswers(newAns);
                  }}
                />
                {opt}
              </label>
            ))}
          </div>
        ))}
        <button onClick={handleSubmitQuiz}>Submit Quiz</button>
      </div>
    );
  }

  if (page === "result") {
    return (
      <div className="container">
        <h2>Your Score: {score}</h2>
        <button onClick={() => setPage("dashboard")}>Back to Dashboard</button>
      </div>
    );
  }

  return null;
}

export default App;





