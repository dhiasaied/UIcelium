import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/gabarito';
import '@fontsource-variable/jetbrains-mono';
import './styles/base.css';
import './styles/sections.css';
import './styles/editor.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
