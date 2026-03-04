import { Toaster } from 'react-hot-toast';
import { BrowserRouter as Router } from 'react-router-dom';
import InstallPrompt from './components/InstallPrompt';
import MapView from './components/MapView';

function App() {
  return (
    <Router>
      <div className="w-full h-full">
        <MapView />
        <InstallPrompt />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1e1f2e',
              color: '#ecf0f1',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
