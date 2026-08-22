import { useEffect, useState } from "react";
import "./App.css";
import { useNavigate } from "react-router-dom";
import { 
  getTasks, 
  addTask as addTaskAPI, 
  updateTask as updateTaskAPI, 
  deleteTask as deleteTaskAPI,
  getPlans,
  addPlan as addPlanAPI,
  deletePlan as deletePlanAPI 
} from "./api";

function App() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // ----- Task (todo) state -----
  const [task, setTask] = useState("");
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // ----- Plan state -----
  const [planTitle, setPlanTitle] = useState("");
  const [planDate, setPlanDate] = useState("");
  const [plans, setPlans] = useState([]);

  // ----- UI state -----
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? JSON.parse(saved) : false;
  });
  const [activeTab, setActiveTab] = useState("mytasks");
  const [reminder, setReminder] = useState(null);

  // ----- Fetch Data from Database on Load -----
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    
    getTasks(token)
      .then((data) => setTodos(data))
      .catch((err) => console.error("Tasks load failed:", err.message));

    
    getPlans(token)
      .then((data) => setPlans(data))
      .catch((err) => console.error("Plans load failed:", err.message));

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, [token, navigate]);

  // Dark Mode Handle
  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
    document.body.classList.toggle("dark", darkMode);
  }, [darkMode]);

  // --- Reminders check ---
  useEffect(() => {
    const checkReminders = () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      plans.forEach((plan) => {
        const planDateObj = new Date(plan.date);
        planDateObj.setHours(0, 0, 0, 0);

        const diffDays = Math.round((planDateObj - today) / (1000 * 60 * 60 * 24));

        const alreadyNotifiedKey = `notified_${plan._id}_${today.toDateString()}`;
        if (diffDays === 1 && !localStorage.getItem(alreadyNotifiedKey)) {
          triggerReminder(plan);
          localStorage.setItem(alreadyNotifiedKey, "true");
        }
      });
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [plans]);

  const triggerReminder = (plan) => {
    setReminder(plan);
    setTimeout(() => setReminder(null), 6000);

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("DayNest reminder", {
        body: `${plan.title} is tomorrow!`,
      });
    }
  };

  // ----- Task Actions (Database Connected) -----
  const addTodo = async () => {
    if (!task.trim()) return;
    try {
      const newTodo = await addTaskAPI(task, token);
      setTodos([newTodo, ...todos]);
      setTask("");
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteTodo = async (id) => {
    try {
      await deleteTaskAPI(id, token);
      setTodos(todos.filter((todo) => todo._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const toggleComplete = async (todo) => {
    try {
      const updated = await updateTaskAPI(
        todo._id,
        { completed: !todo.completed, completedAt: !todo.completed ? new Date() : null },
        token
      );
      setTodos(todos.map((t) => (t._id === todo._id ? updated : t)));
    } catch (err) {
      alert(err.message);
    }
  };

  const startEdit = (todo) => {
    setEditingId(todo._id);
    setEditText(todo.text);
  };

  const saveEdit = async (id) => {
    if (!editText.trim()) {
      setEditingId(null);
      return;
    }
    try {
      const updated = await updateTaskAPI(id, { text: editText }, token);
      setTodos(todos.map((t) => (t._id === id ? updated : t)));
      setEditingId(null);
      setEditText("");
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  // ----- Plan Actions (Database Connected) -----
  const addPlan = async () => {
    if (!planTitle.trim() || !planDate) return;
    try {
      const newPlan = await addPlanAPI(planTitle, planDate, token);
      setPlans([...plans, newPlan]);
      setPlanTitle("");
      setPlanDate("");
    } catch (err) {
      alert(err.message);
    }
  };

  const deletePlan = async (id) => {
    try {
      await deletePlanAPI(id, token);
      setPlans(plans.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const sortedPlans = [...plans].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("default", {
      day: "numeric",
      month: "short",
      year: "numeric",
      weekday: "long",
    });
  };

  const today = new Date();
  const dateNum = today.getDate();
  const monthName = today.toLocaleString("default", { month: "long" });
  const weekday = today.toLocaleString("default", { weekday: "long" });
  const year = today.getFullYear();

  return (
    <div className="page">
      <div className="container">
        {/* Reminder banner */}
        {reminder && (
          <div className="reminderBanner">
            <span className="bellIcon">🔔</span>
            <div>
              <p className="reminderTitle">{reminder.title}</p>
              <p className="reminderSub">is tomorrow — don't forget!</p>
            </div>
            <button className="closeBanner" onClick={() => setReminder(null)}>
              ✕
            </button>
          </div>
        )}

        {/* Top bar */}
        <div className="topBar">
          <div className="logo">
            <span className="logoIcon"></span>
            <span className="logoText">DayNest</span>
          </div>
          <div>
            <button className="themeToggle" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? "Light" : "Dark"}
            </button>
            <button className="themeToggle" onClick={() => navigate("/profile")} style={{ marginLeft: "10px" }}>
              Profile
            </button>
          </div>
        </div>

        <p className="tagline">My Plan, My Daily Planner</p>

        {/* Tabs */}
        <div className="tabs">
          <button className={activeTab === "mytasks" ? "active" : ""} onClick={() => setActiveTab("mytasks")}>
            My Tasks
          </button>
          <button className={activeTab === "myplans" ? "active" : ""} onClick={() => setActiveTab("myplans")}>
            My Plans
          </button>
        </div>
        

        {/* MY TASKS VIEW */}
        {activeTab === "mytasks" && (
          <>
            <div className="dateBox">
              <div className="dateNum">{dateNum}</div>
              <div className="dateInfo">
                <span className="month">{monthName} {year}</span>
                <span className="weekday">{weekday}</span>
              </div>
            </div>

            <div className="inputBox">
              <input 
                value={task} 
                onChange={(e) => setTask(e.target.value)} 
                onKeyDown={(e) => e.key === "Enter" && addTodo()} 
                placeholder="Add a task for today..." 
              />
              <button onClick={addTodo}>Add</button>
            </div>

            <div className="filters">
              <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All</button>
              <button className={filter === "active" ? "active" : ""} onClick={() => setFilter("active")}>Active</button>
              <button className={filter === "completed" ? "active" : ""} onClick={() => setFilter("completed")}>Completed</button>
            </div>

            {filteredTodos.length === 0 && <p className="empty">No tasks here yet!!</p>}

            <ul className="todoList">
              {filteredTodos.map((todo) => (
                <li key={todo._id} className={todo.completed ? "done" : ""}>
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleComplete(todo)}
                  />
                  {editingId === todo._id ? (
                    <input
                      className="editInput"
                      value={editText}
                      autoFocus
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit(todo._id)}
                      onBlur={() => saveEdit(todo._id)}
                    />
                  ) : (
                    <span>{todo.text}</span>
                  )}

                  <div className="actions">
                    {!todo.completed && (
                      editingId === todo._id ? (
                        <button onClick={() => saveEdit(todo._id)}>Save</button>
                      ) : (
                        <button onClick={() => startEdit(todo)}>Edit</button>
                      )
                    )}
                    <button onClick={() => deleteTodo(todo._id)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* MY PLANS VIEW */}
        {activeTab === "myplans" && (
          <div className="calendarBox">
            <p className="calendarHint">Select a date to add a plan</p>

            <div className="planInput">
              <input
                value={planTitle}
                onChange={(e) => setPlanTitle(e.target.value)}
                placeholder="e.g. Doctor's appointment"
              />
            </div>
            <div className="planInput">
              <input
                type="date"
                value={planDate}
                onChange={(e) => setPlanDate(e.target.value)}
              />
              <button onClick={addPlan}>Save</button>
            </div>

            {sortedPlans.length === 0 && <p className="empty">No upcoming plans yet!!</p>}

            <ol className="planList">
              {sortedPlans.map((plan) => (
                <li key={plan._id} className="planItem">
                  <div>
                    <p className="planTitleText">{plan.title}</p>
                    <p className="planDateText">{formatDate(plan.date)}</p>
                  </div>
                  <button onClick={() => deletePlan(plan._id)}>Delete</button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;