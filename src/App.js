import './App.css';
import Weather from './components/Weather';
import HendlrContext from './contexts/LanguageContext';

function App() {
  return (
    <HendlrContext>
      <div className="App">
        <Weather />
      </div>
    </HendlrContext>
  );
}

export default App;
