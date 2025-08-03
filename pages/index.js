import React, { useState, useRef, useEffect } from 'react';

const TwoPlayerTypingGame = () => {
  const [inputText, setInputText] = useState('');
  const [typedWords, setTypedWords] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(1); // 1 or 2
  const [duplicateWarning, setDuplicateWarning] = useState('');
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [player1Name, setPlayer1Name] = useState('Player 1');
  const [player2Name, setPlayer2Name] = useState('Player 2');
  const [showNameEditor, setShowNameEditor] = useState(false);
  const [tempPlayer1Name, setTempPlayer1Name] = useState('Player 1');
  const [tempPlayer2Name, setTempPlayer2Name] = useState('Player 2');
  const inputRef = useRef(null);

  // Colors for each letter
  const letterColors = [
    'text-red-500',
    'text-blue-500', 
    'text-green-500',
    'text-yellow-500',
    'text-purple-500',
    'text-pink-500',
    'text-indigo-500',
    'text-orange-500',
    'text-teal-500',
    'text-cyan-500',
    'text-lime-500',
    'text-emerald-500',
    'text-violet-500',
    'text-fuchsia-500',
    'text-rose-500',
    'text-amber-500'
  ];

  // Colors and styles for each player
  const playerStyles = {
    1: {
      bgColor: 'bg-blue-500/20',
      borderColor: 'border-blue-400',
      textColor: 'text-blue-300',
      name: player1Name,
      emoji: '🔵'
    },
    2: {
      bgColor: 'bg-red-500/20',
      borderColor: 'border-red-400', 
      textColor: 'text-red-300',
      name: player2Name,
      emoji: '🔴'
    }
  };

  // Function to get color for each letter
  const getLetterColor = (index) => {
    return letterColors[index % letterColors.length];
  };

  // Function to check if text is English only
  const isEnglishOnly = (text) => {
    const englishRegex = /^[a-zA-Z\s]+$/;
    return englishRegex.test(text);
  };

  // Function to handle input change - allow only English letters
  const handleInputChange = (e) => {
    const value = e.target.value;
    // Allow only English letters and spaces
    if (value === '' || isEnglishOnly(value)) {
      setInputText(value);
    }
  };

  // Function to handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      const word = inputText.trim().toLowerCase();
      
      if (word) {
        // Check if it's English only
        if (!isEnglishOnly(word)) {
          setDuplicateWarning('⚠️ Please type English letters only!');
          setTimeout(() => setDuplicateWarning(''), 3000);
          return;
        }

        // Check if it's a single word (no spaces)
        if (word.includes(' ')) {
          setDuplicateWarning('⚠️ Please type single words only, not sentences!');
          setTimeout(() => setDuplicateWarning(''), 3000);
          return;
        }

        // Check word length (at least 2 letters)
        if (word.length < 2) {
          setDuplicateWarning('⚠️ Please type words with at least 2 letters!');
          setTimeout(() => setDuplicateWarning(''), 3000);
          return;
        }
        
        // Check for duplicate words
        const existingWord = typedWords.find(w => w.word === word);
        if (existingWord) {
          setDuplicateWarning(`⚠️ Word "${word}" was already typed by ${playerStyles[existingWord.player].name}! Please type a new word`);
          setTimeout(() => setDuplicateWarning(''), 3000);
        } else {
          // Add new word with player information
          const newWord = {
            word: word,
            player: currentPlayer,
            timestamp: Date.now()
          };
          setTypedWords([...typedWords, newWord]);
          
          // Update score
          if (currentPlayer === 1) {
            setPlayer1Score(player1Score + 1);
          } else {
            setPlayer2Score(player2Score + 1);
          }
          
          // Switch player
          setCurrentPlayer(currentPlayer === 1 ? 2 : 1);
          setDuplicateWarning('');
        }
        
        setInputText('');
      }
    }
  };

  // Function to start new game
  const startNewGame = () => {
    setInputText('');
    setTypedWords([]);
    setDuplicateWarning('');
    setCurrentPlayer(1);
    setPlayer1Score(0);
    setPlayer2Score(0);
    inputRef.current?.focus();
  };

  // Function to save player names
  const savePlayerNames = () => {
    setPlayer1Name(tempPlayer1Name.trim() || 'Player 1');
    setPlayer2Name(tempPlayer2Name.trim() || 'Player 2');
    setShowNameEditor(false);
  };

  // Function to cancel name editing
  const cancelNameEdit = () => {
    setTempPlayer1Name(player1Name);
    setTempPlayer2Name(player2Name);
    setShowNameEditor(false);
  };

  // Function to open name editor
  const openNameEditor = () => {
    setTempPlayer1Name(player1Name);
    setTempPlayer2Name(player2Name);
    setShowNameEditor(true);
  };

  // Function to export game as JSON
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
      gameVersion: '1.0'
    };

    const dataStr = JSON.stringify(gameData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `typing-game-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Function to import game from JSON
  const importGame = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const gameData = JSON.parse(e.target.result);
        
        // Validate data
        if (gameData.typedWords && Array.isArray(gameData.typedWords)) {
          setTypedWords(gameData.typedWords);
          setCurrentPlayer(gameData.currentPlayer || 1);
          setPlayer1Score(gameData.player1Score || 0);
          setPlayer2Score(gameData.player2Score || 0);
          setPlayer1Name(gameData.player1Name || 'Player 1');
          setPlayer2Name(gameData.player2Name || 'Player 2');
          setDuplicateWarning('');
          setInputText('');
          
          // Show confirmation message
          alert(`✅ Game imported successfully!\n📊 Found ${gameData.typedWords.length} words\n👥 Players: ${gameData.player1Name || 'Player 1'} vs ${gameData.player2Name || 'Player 2'}\n📅 Exported on: ${new Date(gameData.exportDate).toLocaleString()}`);
        } else {
          alert('❌ Invalid JSON file. Please select a valid file');
        }
      } catch (error) {
        alert('❌ Cannot read file. Please check your JSON file');
      }
    };
    reader.readAsText(file);
    
    // Reset input file
    event.target.value = '';
  };

  // Function to delete last word
  const deleteLastWord = () => {
    if (typedWords.length > 0) {
      const lastWord = typedWords[typedWords.length - 1];
      
      // Reduce score of the player who typed the last word
      if (lastWord.player === 1) {
        setPlayer1Score(Math.max(0, player1Score - 1));
      } else {
        setPlayer2Score(Math.max(0, player2Score - 1));
      }
      
      setTypedWords(typedWords.slice(0, -1));
      setDuplicateWarning('');
    }
  };

  // Focus input when component mounts
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            🎮 Word game By wawa
          </h1>
          <p className="text-gray-300">Competitive English word typing game - Take turns!</p>
          <button
            onClick={openNameEditor}
            className="mt-3 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors duration-200 text-sm"
          >
            ✏️ Edit Player Names
          </button>
        </div>

        {/* Name Editor Modal */}
        {showNameEditor && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-gray-600">
              <h3 className="text-xl font-bold text-white mb-4 text-center">✏️ Edit Player Names</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-blue-300 text-sm font-medium mb-2">
                    🔵 Player 1 Name
                  </label>
                  <input
                    type="text"
                    value={tempPlayer1Name}
                    onChange={(e) => setTempPlayer1Name(e.target.value)}
                    placeholder="Enter Player 1 name"
                    className="w-full px-3 py-2 bg-white/10 text-white rounded-lg border border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    maxLength={20}
                  />
                </div>
                
                <div>
                  <label className="block text-red-300 text-sm font-medium mb-2">
                    🔴 Player 2 Name
                  </label>
                  <input
                    type="text"
                    value={tempPlayer2Name}
                    onChange={(e) => setTempPlayer2Name(e.target.value)}
                    placeholder="Enter Player 2 name"
                    className="w-full px-3 py-2 bg-white/10 text-white rounded-lg border border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400"
                    maxLength={20}
                  />
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button
                  onClick={savePlayerNames}
                  className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors duration-200 font-medium"
                >
                  ✅ Save
                </button>
                <button
                  onClick={cancelNameEdit}
                  className="flex-1 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors duration-200 font-medium"
                >
                  ❌ Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Player Status & Score */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Player 1 */}
          <div className={`p-4 rounded-2xl border-2 transition-all duration-300 ${
            currentPlayer === 1 
              ? `${playerStyles[1].bgColor} ${playerStyles[1].borderColor} animate-pulse` 
              : 'bg-gray-700/30 border-gray-600'
          }`}>
            <div className="text-center">
              <div className="text-2xl mb-2">{playerStyles[1].emoji}</div>
              <h3 className={`text-xl font-bold ${currentPlayer === 1 ? playerStyles[1].textColor : 'text-gray-400'}`}>
                {playerStyles[1].name}
              </h3>
              <p className={`text-2xl font-bold ${currentPlayer === 1 ? 'text-white' : 'text-gray-500'}`}>
                {player1Score} words
              </p>
              {currentPlayer === 1 && <p className="text-sm text-blue-300 mt-1">🎯 Your turn!</p>}
            </div>
          </div>

          {/* Player 2 */}
          <div className={`p-4 rounded-2xl border-2 transition-all duration-300 ${
            currentPlayer === 2 
              ? `${playerStyles[2].bgColor} ${playerStyles[2].borderColor} animate-pulse` 
              : 'bg-gray-700/30 border-gray-600'
          }`}>
            <div className="text-center">
              <div className="text-2xl mb-2">{playerStyles[2].emoji}</div>
              <h3 className={`text-xl font-bold ${currentPlayer === 2 ? playerStyles[2].textColor : 'text-gray-400'}`}>
                {playerStyles[2].name}
              </h3>
              <p className={`text-2xl font-bold ${currentPlayer === 2 ? 'text-white' : 'text-gray-500'}`}>
                {player2Score} words
              </p>
              {currentPlayer === 2 && <p className="text-sm text-red-300 mt-1">🎯 Your turn!</p>}
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-6 border border-white/20">
          <div className="flex flex-col space-y-4">
            <div className="text-center mb-2">
              <p className={`text-lg font-medium ${playerStyles[currentPlayer].textColor}`}>
                {playerStyles[currentPlayer].emoji} {playerStyles[currentPlayer].name}'s Turn
              </p>
            </div>
            
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
              placeholder={`${playerStyles[currentPlayer].name}, type an English word here... (A-Z only)`}
              className={`w-full px-4 py-3 text-lg rounded-xl bg-white/20 text-white placeholder-gray-300 border-2 focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 ${
                currentPlayer === 1 
                  ? 'border-blue-400 focus:ring-blue-400' 
                  : 'border-red-400 focus:ring-red-400'
              }`}
            />
            
            {/* Show letters being typed with colors */}
            {inputText && (
              <div className="flex flex-wrap items-center gap-1 p-4 bg-black/20 rounded-xl">
                <span className="text-gray-300 mr-2">Preview:</span>
                {inputText.split('').map((letter, index) => (
                  <span
                    key={index}
                    className={`text-2xl font-bold transition-all duration-200 ${getLetterColor(index)}`}
                  >
                    {letter}
                  </span>
                ))}
              </div>
            )}

            <p className="text-sm text-gray-300 text-center">
              💡 Press <kbd className="px-2 py-1 bg-gray-700 rounded text-white">Enter</kbd> to add word and switch player<br/>
              <span className="text-yellow-300">🔤 English letters (A-Z) only</span>
            </p>
          </div>
        </div>

        {/* Warning Message */}
        {duplicateWarning && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6 animate-bounce">
            <p className="text-red-300 text-center font-medium">{duplicateWarning}</p>
          </div>
        )}

        {/* Control Buttons */}
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          <button
            onClick={startNewGame}
            className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors duration-200 font-medium"
          >
            🎮 New Game
          </button>
          
          <button
            onClick={exportGame}
            disabled={typedWords.length === 0}
            className="px-6 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-xl transition-colors duration-200 font-medium"
          >
            💾 Save Game
          </button>
          
          <label className="px-6 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-colors duration-200 font-medium cursor-pointer">
            📁 Continue Game
            <input
              type="file"
              accept=".json"
              onChange={importGame}
              className="hidden"
            />
          </label>
          
          <button
            onClick={deleteLastWord}
            disabled={typedWords.length === 0}
            className="px-6 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-500 disabled:cursor-not-allowed text-white rounded-xl transition-colors duration-200 font-medium"
          >
            ↩️ Delete Last
          </button>
        </div>

        {/* Game Stats */}
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 mb-6 border border-white/20">
          <div className="text-center">
            <p className="text-white text-lg mb-2">
              📊 Total Words: <span className="font-bold text-purple-300">{typedWords.length}</span>
            </p>
            <div className="text-sm text-gray-300 mb-3">
              {player1Score > player2Score ? (
                <span className="text-blue-300">🏆 {playerStyles[1].name} is leading!</span>
              ) : player2Score > player1Score ? (
                <span className="text-red-300">🏆 {playerStyles[2].name} is leading!</span>
              ) : (
                <span className="text-yellow-300">🤝 It's a tie!</span>
              )}
            </div>
            
            {/* Additional info for Export/Import */}
            {typedWords.length > 0 && (
              <div className="text-xs text-gray-400 bg-black/20 rounded-lg p-2 mt-2">
                💡 Use "Save Game" to export data as JSON file and "Continue Game" to import and resume later
              </div>
            )}
          </div>
        </div>

        {/* Display Typed Words */}
        {typedWords.length > 0 && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <h2 className="text-2xl font-bold text-white mb-4">🎨 Typed Words:</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {typedWords.map((wordObj, wordIndex) => (
                <div
                  key={wordIndex}
                  className={`rounded-xl p-4 border-2 hover:scale-105 transition-all duration-200 ${
                    wordObj.player === 1 
                      ? `${playerStyles[1].bgColor} ${playerStyles[1].borderColor}` 
                      : `${playerStyles[2].bgColor} ${playerStyles[2].borderColor}`
                  }`}
                >
                  <div className="text-center mb-2">
                    <span className="text-sm font-medium">
                      {playerStyles[wordObj.player].emoji} {playerStyles[wordObj.player].name}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-1 mb-2">
                    {wordObj.word.split('').map((letter, letterIndex) => (
                      <span
                        key={letterIndex}
                        className={`text-3xl font-bold transition-all duration-200 hover:scale-110 ${getLetterColor(letterIndex)}`}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                  <p className="text-gray-300 text-center text-sm">
                    Word #{wordIndex + 1}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {typedWords.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⌨️</div>
            <p className="text-gray-400 text-lg mb-2">Ready to start!</p>
            <p className="text-blue-300">{playerStyles[1].emoji} {playerStyles[1].name} goes first!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TwoPlayerTypingGame;