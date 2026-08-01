import { useState, useEffect } from 'react'
import './App.css';
import "prismjs/themes/prism-tomorrow.css";
import prism from "prismjs"
import EditorImport from "react-simple-code-editor";
import axios from "axios";
import Markdown from "react-markdown";

const Editor = EditorImport.default ?? EditorImport;

function App() {
  const [code, setCode] = useState("")
  const [review, setReview] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    prism.highlightAll()
  })

  function handleCodeChange(newCode) {
    setCode(newCode)
    setReview("") // clear old review the moment code changes
  }

  async function reviewCode() {
    setLoading(true)
    setReview("") // also clear right before a new request, in case they clicked Review without editing

    try {
      const response = await axios.post("http://localhost:3000/ai/get-review", { code })
      setReview(response.data)
    } catch (error) {
      console.error('Review failed:', error)
      setReview("⚠️ Something went wrong while reviewing your code. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
    <main>
      <div className="left">
        <div className="code">
          <Editor 
            value={code}
            onValueChange={handleCodeChange}
            highlight={code => prism.highlight(code, prism.languages.javascript, "javascript")}
            padding={10}
            style={{
              fontFamily: '"Fira code", "Fira Mono", monospace',
              fontSize: 16,
              border: "1px solid #ddd",
              borderRadius: "5px",
              height: "100%",
              width: "100%"
            }}
          />
          <div onClick={reviewCode} className="review">
            {loading ? "Reviewing..." : "Review"}
          </div>
        </div>
      </div>
      <div className="right">
        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Analyzing your code...</p>
          </div>
        ) : review ? (
          <Markdown>{review}</Markdown>
        ) : (
          <p className="empty-state">Write some code and click Review to get AI feedback.</p>
        )}
      </div>
    </main>
    </>
  )
}

export default App;