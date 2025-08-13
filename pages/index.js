import React, { useEffect, useMemo, useRef, useState } from "react";

export default function TwoPlayerTypingGameEnhanced() {
  // ====== Core States ======
  const [inputText, setInputText] = useState("");
  const [typedWords, setTypedWords] = useState([]); // {word, player, ts}
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [duplicateWarning, setDuplicateWarning] = useState("");

  // Scores
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);

  // Names
  const [player1Name, setPlayer1Name] = useState("Player 1");
  const [player2Name, setPlayer2Name] = useState("Player 2");
  const [showNameEditor, setShowNameEditor] = useState(false);
  const [tempPlayer1Name, setTempPlayer1Name] = useState("Player 1");
  const [tempPlayer2Name, setTempPlayer2Name] = useState("Player 2");

  // Cute mode (off by default for minimal look)
  const [cuteMode, setCuteMode] = useState(false);

  // Timer (optional)
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [turnSeconds, setTurnSeconds] = useState(10);
  const [timeLeft, setTimeLeft] = useState(turnSeconds);

  // Skip (limited per game per player)
  const [skips, setSkips] = useState({ 1: 1, 2: 1 });

  const inputRef = useRef(null);

  // ====== Appearance (kept for cute mode only) ======
  const playerStyles = useMemo(
    () => ({
      1: cuteMode
        ? {
            bgColor: "bg-pink-500/20",
            borderColor: "border-pink-300",
            textColor: "text-pink-200",
            name: player1Name,
            emoji: "💗",
          }
        : {
            bgColor: "bg-white",
            borderColor: "border-gray-200",
            textColor: "text-gray-900",
            name: player1Name,
            emoji: "👤",
          },
      2: cuteMode
        ? {
            bgColor: "bg-violet-500/20",
            borderColor: "border-violet-300",
            textColor: "text-violet-200",
            name: player2Name,
            emoji: "💜",
          }
        : {
            bgColor: "bg-white",
            borderColor: "border-gray-200",
            textColor: "text-gray-900",
            name: player2Name,
            emoji: "👤",
          },
    }),
    [cuteMode, player1Name, player2Name]
  );

  // === Simple word renderer: neutral look, highlight only first & last ===
  const highlightClass = useMemo(
    () => (cuteMode ? "text-pink-600" : "text-gray-900"),
    [cuteMode]
  );
  const renderWord = (w, sizeClass = "text-3xl") => {
    const chars = w.split("");
    return (
      <span className="flex flex-wrap items-center justify-center gap-1">
        {chars.map((ch, idx) => {
          const isEdge = idx === 0 || idx === chars.length - 1;
          return (
            <span
              key={idx}
              className={`${sizeClass} font-semibold ${isEdge ? highlightClass : "text-gray-800"}`}
            >
              {ch}
            </span>
          );
        })}
      </span>
    );
  };

  // ====== Helpers ======
  const isEnglishOnly = (text) => /^[a-zA-Z]+$/.test(text);

  const requiredStart = useMemo(() => {
    if (typedWords.length === 0) return null;
    const last = typedWords[typedWords.length - 1].word;
    return last[last.length - 1];
  }, [typedWords]);

  const startsWithRequired = useMemo(() => {
    if (!requiredStart) return true; // first word, anything valid
    return inputText.trim().toLowerCase().startsWith(requiredStart);
  }, [inputText, requiredStart]);

  const lastWord = useMemo(
    () => (typedWords.length ? typedWords[typedWords.length - 1].word : ""),
    [typedWords]
  );
  const wordSet = useMemo(() => new Set(typedWords.map((w) => w.word)), [typedWords]);

  // Score policy: base 1 + bonus for length >=5 (+1), >=8 (+2)
  const calcScore = (w) => {
    let s = 1;
    if (w.length >= 8) s += 2;
    else if (w.length >= 5) s += 1;
    return s;
  };

  // ====== LocalStorage autosave ======
  useEffect(() => {
    const saved = localStorage.getItem("wordGameSave_v3Cute");
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setTypedWords(data.typedWords || []);
        setCurrentPlayer(data.currentPlayer || 1);
        setPlayer1Score(data.player1Score || 0);
        setPlayer2Score(data.player2Score || 0);
        setPlayer1Name(data.player1Name || "Player 1");
        setPlayer2Name(data.player2Name || "Player 2");
        setSkips(data.skips || { 1: 1, 2: 1 });
        setCuteMode(data.cuteMode ?? false);
      } catch {}
    }
  }, []);

  useEffect(() => {
    const data = {
      typedWords,
      currentPlayer,
      player1Score,
      player2Score,
      player1Name,
      player2Name,
      skips,
      cuteMode,
    };
    localStorage.setItem("wordGameSave_v3Cute", JSON.stringify(data));
  }, [typedWords, currentPlayer, player1Score, player2Score, player1Name, player2Name, skips, cuteMode]);

  // ====== Timer ======
  useEffect(() => {
    if (!timerEnabled) return;
    setTimeLeft(turnSeconds);
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          setCurrentPlayer((p) => (p === 1 ? 2 : 1));
          return turnSeconds;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [currentPlayer, timerEnabled, turnSeconds, typedWords.length]);

  // ====== Actions ======
  const warn = (msg) => {
    setDuplicateWarning(msg);
    setTimeout(() => setDuplicateWarning(""), 2000);
  };

  const submitWord = () => {
    const word = inputText.trim().toLowerCase();
    if (!word) return;
    if (!isEnglishOnly(word)) return warn("⚠️ English letters only (A-Z)");
    if (word.length < 2) return warn("⚠️ Minimum 2 letters");
    if (word.includes(" ")) return warn("⚠️ Single word only");
    if (wordSet.has(word)) return warn(`⚠️ "${word}" is already used!`);
    if (requiredStart && word[0] !== requiredStart) {
      return warn(`⚠️ Must start with "${requiredStart.toUpperCase()}"`);
    }

    const newWord = { word, player: currentPlayer, ts: Date.now() };
    setTypedWords((arr) => [...arr, newWord]);

    const score = calcScore(word);
    if (currentPlayer === 1) setPlayer1Score((s) => s + score);
    else setPlayer2Score((s) => s + score);

    setInputText("");
    setDuplicateWarning("");
    setCurrentPlayer((p) => (p === 1 ? 2 : 1));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Backspace" && inputText === "") {
      e.preventDefault();
      deleteLastWord(true); // give turn back
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      submitWord();
    }
  };

  const startNewGame = () => {
    setInputText("");
    setTypedWords([]);
    setDuplicateWarning("");
    setCurrentPlayer(1);
    setPlayer1Score(0);
    setPlayer2Score(0);
    setSkips({ 1: 1, 2: 1 });
    inputRef.current?.focus();
  };

  const deleteLastWord = (giveTurnBack = false) => {
    setTypedWords((arr) => {
      if (arr.length === 0) return arr;
      const last = arr[arr.length - 1];
      const next = arr.slice(0, -1);
      if (last.player === 1) setPlayer1Score((s) => Math.max(0, s - calcScore(last.word)));
      else setPlayer2Score((s) => Math.max(0, s - calcScore(last.word)));
      if (giveTurnBack) setCurrentPlayer(last.player);
      return next;
    });
  };

  const skipTurn = () => {
    if (skips[currentPlayer] <= 0) return warn("⚠️ No skip left");
    setSkips((s) => ({ ...s, [currentPlayer]: s[currentPlayer] - 1 }));
    setCurrentPlayer((p) => (p === 1 ? 2 : 1));
  };

  const savePlayerNames = () => {
    setPlayer1Name(tempPlayer1Name.trim() || "Player 1");
    setPlayer2Name(tempPlayer2Name.trim() || "Player 2");
    setShowNameEditor(false);
  };
  const cancelNameEdit = () => {
    setTempPlayer1Name(player1Name);
    setTempPlayer2Name(player2Name);
    setShowNameEditor(false);
  };
  const openNameEditor = () => {
    setTempPlayer1Name(player1Name);
    setTempPlayer2Name(player2Name);
    setShowNameEditor(true);
  };

  // Export / Import (unchanged)
  const exportGame = () => {
    const gameData = {
      typedWords,
      currentPlayer,
      player1Score,
      player2Score,
      player1Name,
      player2Name,
      totalWords: typedWords.length,
      exportDate: new Date().toISOString(),
      gameVersion: "3.0-minimal",
      skips,
      cuteMode,
    };
    const dataStr = JSON.stringify(gameData, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `typing-game-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const importGame = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const gameData = JSON.parse(e.target.result);
        if (gameData.typedWords && Array.isArray(gameData.typedWords)) {
          setTypedWords(gameData.typedWords);
          setCurrentPlayer(gameData.currentPlayer || 1);
          setPlayer1Score(gameData.player1Score || 0);
          setPlayer2Score(gameData.player2Score || 0);
          setPlayer1Name(gameData.player1Name || "Player 1");
          setPlayer2Name(gameData.player2Name || "Player 2");
          setSkips(gameData.skips || { 1: 1, 2: 1 });
          setCuteMode(gameData.cuteMode ?? false);
          setDuplicateWarning("");
          setInputText("");
          alert(`✅ Imported!\n📊 ${gameData.typedWords.length} words\n👥 ${gameData.player1Name || "Player 1"} vs ${gameData.player2Name || "Player 2"}`);
        } else alert("❌ Invalid JSON");
      } catch (err) {
        alert("❌ Cannot read file");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // ====== UI ======
  return (
    <div className={`min-h-screen p-6 ${
      cuteMode
        ? "bg-gradient-to-br from-rose-900 via-fuchsia-900 to-violet-900"
        : "bg-slate-100"
    }`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className={`text-4xl font-bold ${cuteMode ? "text-white" : "text-gray-900"} mb-2`}>
            {cuteMode ? "💖 Word Chain (Cute) 💫" : "Word Chain — Minimal"}
          </h1>
          <p className={`${cuteMode ? "text-gray-200" : "text-gray-600"}`}>
            Type English words in turn. Each new word must start with the last letter of the previous word.
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={openNameEditor}
              className={`${cuteMode ? "bg-white/20 text-white border-white/20 hover:bg-white/30" : "bg-white text-gray-800 border border-gray-300 hover:bg-gray-50"} px-4 py-2 rounded-xl transition-colors duration-200 text-sm`}
            >
              ✏️ Edit Player Names
            </button>
            <label className={`${cuteMode ? "bg-white/10 text-gray-100 border-white/10" : "bg-white text-gray-700 border border-gray-200"} flex items-center gap-2 text-sm px-3 py-2 rounded-xl`}>
              <input type="checkbox" checked={timerEnabled} onChange={(e) => setTimerEnabled(e.target.checked)} />
              ⏱️ Timer
            </label>
            <div className={`${cuteMode ? "bg-white/10 text-gray-100 border-white/10" : "bg-white text-gray-700 border border-gray-200"} flex items-center gap-2 text-sm px-3 py-2 rounded-xl`}>
              <span>⏳</span>
              <input
                type="number"
                min={5}
                max={60}
                value={turnSeconds}
                onChange={(e) => setTurnSeconds(Math.max(5, Math.min(60, Number(e.target.value) || 10)))}
                className="w-16 bg-transparent border-b border-gray-300 focus:outline-none text-center"
              />
              <span>s / turn</span>
            </div>
            <label className={`${cuteMode ? "bg-white/10 text-gray-100 border-white/10" : "bg-white text-gray-700 border border-gray-200"} flex items-center gap-2 text-sm px-3 py-2 rounded-xl`}>
              <input type="checkbox" checked={cuteMode} onChange={(e) => setCuteMode(e.target.checked)} />
              ✨ Cute mode
            </label>
          </div>
        </div>

        {/* Name Editor Modal */}
        {showNameEditor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md border border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 text-center">✏️ Edit Player Names</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">{playerStyles[1].emoji} Player 1</label>
                  <input
                    type="text"
                    value={tempPlayer1Name}
                    onChange={(e) => setTempPlayer1Name(e.target.value)}
                    placeholder="Enter Player 1 name"
                    className="w-full px-3 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                    maxLength={20}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700">{playerStyles[2].emoji} Player 2</label>
                  <input
                    type="text"
                    value={tempPlayer2Name}
                    onChange={(e) => setTempPlayer2Name(e.target.value)}
                    placeholder="Enter Player 2 name"
                    className="w-full px-3 py-2 bg-white text-gray-900 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
                    maxLength={20}
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={savePlayerNames} className="flex-1 px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg font-medium">✅ Save</button>
                <button onClick={cancelNameEdit} className="flex-1 px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 rounded-lg font-medium">❌ Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Player Status & Score */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {[1, 2].map((p) => (
            <div
              key={p}
              className={`p-4 rounded-2xl border transition-all duration-300 ${currentPlayer === p ? `bg-white ${playerStyles[p].borderColor}` : "bg-white border-gray-200"}`}
            >
              <div className="text-center">
                <div className="text-2xl mb-2">{playerStyles[p].emoji}</div>
                <h3 className={`text-xl font-semibold ${currentPlayer === p ? "text-gray-900" : "text-gray-500"}`}>{playerStyles[p].name}</h3>
                <p className={`text-2xl font-bold ${currentPlayer === p ? "text-gray-900" : "text-gray-600"}`}>
                  {p === 1 ? player1Score : player2Score} pts
                </p>
                {currentPlayer === p && (
                  <p className="text-sm text-gray-700 mt-1 flex items-center justify-center gap-2">
                    🎯 Your turn {timerEnabled && <span className="text-gray-600">• ⏳ {timeLeft}s</span>}
                  </p>
                )}
                <p className="text-xs text-gray-600 mt-1">Skip left: <span className="text-gray-900">{skips[p]}</span></p>
              </div>
            </div>
          ))}
        </div>

        {/* Input Section */}
        <div className="bg-white rounded-2xl p-6 mb-6 border border-gray-200">
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between">
              <p className={`text-lg font-medium text-gray-800`}>
                {playerStyles[currentPlayer].emoji} {playerStyles[currentPlayer].name}'s Turn
              </p>
              <div className="flex items-center gap-2">
                <span className="text-gray-600 text-sm">Required start:</span>
                <span className="px-2 py-1 rounded-lg bg-gray-50 border border-gray-200 text-gray-800 text-sm">
                  {requiredStart ? requiredStart.toUpperCase() : "Any"}
                </span>
              </div>
            </div>

            {/* Last word + typing live preview */}
            <div className="rounded-2xl p-4 bg-white border border-gray-200 shadow-sm">
              <div className="text-xs uppercase tracking-wide text-gray-600 mb-1">Last → Now</div>
              <div className="flex items-center flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full bg-gray-50 text-gray-800 border border-gray-200">{lastWord || "—"}</span>
                <span className="opacity-70">➡️</span>
                <span className="px-3 py-1 rounded-full bg-gray-50 border border-gray-200">
                  <span className="text-lg font-semibold text-gray-900">
                    {inputText || "type your word..."}
                  </span>
                </span>
                {!startsWithRequired && requiredStart && (
                  <span className="ml-2 text-gray-600 text-sm">start with {requiredStart.toUpperCase()} 💡</span>
                )}
              </div>
            </div>

            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "" || /^[a-zA-Z]+$/.test(v)) setInputText(v);
              }}
              onKeyDown={handleKeyDown}
              placeholder={`${playerStyles[currentPlayer].name}, type an English word here... (A-Z only)`}
              className={`w-full px-4 py-3 text-lg rounded-xl bg-white text-gray-900 placeholder-gray-400 border focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 border-gray-300 focus:ring-gray-400 ${startsWithRequired ? "ring-0" : "ring-2 ring-red-400"}`}
              aria-label="Word input"
            />

            {inputText && (
              <div className="flex flex-wrap items-center gap-2 p-4 bg-gray-50 rounded-xl">
                <span className="text-gray-600 mr-2">Preview:</span>
                {renderWord(inputText, "text-2xl")}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button onClick={submitWord} className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white rounded-lg">Add (Enter)</button>
              <button onClick={startNewGame} className="px-4 py-2 bg-white border border-gray-300 text-gray-800 hover:bg-gray-50 rounded-lg">New Game</button>
              <button onClick={() => deleteLastWord(true)} disabled={typedWords.length === 0} className="px-4 py-2 bg-white border border-gray-300 text-gray-800 hover:bg-gray-50 disabled:bg-gray-200 disabled:cursor-not-allowed rounded-lg">Delete Last</button>
              <button onClick={skipTurn} disabled={skips[currentPlayer] <= 0} className="px-4 py-2 bg-white border border-gray-300 text-gray-800 hover:bg-gray-50 disabled:bg-gray-200 disabled:cursor-not-allowed rounded-lg">Skip Turn</button>
              <button onClick={exportGame} disabled={typedWords.length === 0} className="px-4 py-2 bg-white border border-gray-300 text-gray-800 hover:bg-gray-50 disabled:bg-gray-200 disabled:cursor-not-allowed rounded-lg">Save Game</button>
              <label className="px-4 py-2 bg-white border border-gray-300 text-gray-800 hover:bg-gray-50 rounded-lg cursor-pointer">
                Continue Game
                <input type="file" accept=".json" onChange={importGame} className="hidden" />
              </label>
            </div>

            <p className="text-sm text-gray-700">
              💡 Score: base 1 point per word, +1 if length ≥5, +2 if length ≥8.
            </p>
          </div>
        </div>

        {/* Warning Message */}
        {duplicateWarning && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
            <p className="text-yellow-800 text-center font-medium">{duplicateWarning}</p>
          </div>
        )}

        {/* Stats */}
        <div className="bg-white rounded-2xl p-4 mb-6 border border-gray-200">
          <div className="text-center">
            <p className="text-gray-900 text-lg mb-2">
              📊 Total Words: <span className="font-bold text-gray-900">{typedWords.length}</span>
            </p>
            <div className="text-sm text-gray-700 mb-3">
              {player1Score > player2Score ? (
                <span className="text-gray-800">🏆 {playerStyles[1].name} is leading!</span>
              ) : player2Score > player1Score ? (
                <span className="text-gray-800">🏆 {playerStyles[2].name} is leading!</span>
              ) : (
                <span className="text-gray-700">🤝 It's a tie!</span>
              )}
            </div>
          </div>
        </div>

        {/* Word chain */}
        {typedWords.length > 0 ? (
          <div className="bg-white rounded-2xl p-6 border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">🔗 Word Chain</h2>
            <div className="flex flex-wrap items-center gap-2 text-gray-900">
              {typedWords.map((w, i) => (
                <React.Fragment key={i}>
                  <span className="px-2 py-1 rounded-2xl border border-gray-300 bg-gray-50">{w.word}</span>
                  {i < typedWords.length - 1 && <span className="opacity-70">➡️</span>}
                </React.Fragment>
              ))}
            </div>

            <h3 className="text-xl text-gray-900 mt-6 mb-3">🎨 Typed Words (cards)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {typedWords.map((wordObj, wordIndex) => (
                <div
                  key={wordIndex}
                  className="rounded-2xl p-4 border bg-white border-gray-200 transition-all duration-200"
                >
                  <div className="text-center mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      {playerStyles[wordObj.player].emoji} {playerStyles[wordObj.player].name}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1 mb-2">
                    {renderWord(wordObj.word, "text-3xl")}
                  </div>
                  <p className="text-gray-600 text-center text-sm">Word #{wordIndex + 1}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⌨️</div>
            <p className="text-gray-700 text-lg mb-2">Ready to start!</p>
            <p className="text-gray-700">{playerStyles[1].emoji} {playerStyles[1].name} goes first!</p>
          </div>
        )}
      </div>
    </div>
  );
}
