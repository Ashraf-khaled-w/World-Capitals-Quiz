import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const db = new pg.Client({
  user: "postgres",
  host: "localhost",
  database: "world",
  password: "Hadoasho@20",
  port: 5432,
});


const app = express();
const port = 3000;

db.connect();


let quiz = [];
let currentIndex = 0;
db.query("SELECT * FROM capitals", (err,res) => {
  if (err) {
    console.log(err);
  } else {
    quiz = res.rows;
    shuffleArray(quiz);
  }
  db.end();
})
let totalCorrect = 0;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let currentQuestion = {};

// GET home page
app.get("/", async (req, res) => {
  totalCorrect = 0;
  await nextQuestion();
  console.log(currentQuestion);
  res.render("index.ejs", { question: currentQuestion });
});

// POST a new post
app.post("/submit", (req, res) => {
  let answer = req.body.answer.trim();
  let isCorrect = false;
  if (currentQuestion.capital.toLowerCase() === answer.toLowerCase()) {
    totalCorrect++;
    console.log(totalCorrect);
    isCorrect = true;
  }

  nextQuestion();
  res.render("index.ejs", {
    question: currentQuestion,
    wasCorrect: isCorrect,
    totalScore: totalCorrect,
  });
  console.log(currentQuestion);
});

function shuffleArray(array) {
  
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

async function nextQuestion() {
  if (currentIndex < quiz.length) {
    currentQuestion = quiz[currentIndex];
    currentIndex++;
  } else {
    currentIndex = 0;
    shuffleArray(quiz);
    currentQuestion = quiz[currentIndex];

  }
}

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
