import { createRoot } from 'react-dom/client';
import { os } from './lib/os';
import { useSelect } from './lib/store';
import { Login, Desktop } from './shell/shell';
import './styles.css';

function App() {
  const user = useSelect(os, (s) => s.user);
  return <><div className="wall" />{user ? <Desktop /> : <Login />}</>;
}
createRoot(document.getElementById('root')!).render(<App />);
