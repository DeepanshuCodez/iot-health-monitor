import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Report from './components/Report';
import AboutModal from './components/AboutModal';
import Chatbox from './components/Chatbox';

function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const toggleModal = () => {
    setIsModalOpen(!isModalOpen);
  };

  return (
    <>
      <Navbar onAboutClick={toggleModal} activeTab={activeTab} setActiveTab={setActiveTab} />
      {activeTab === 'dashboard' ? <Dashboard /> : <Report />}
      {isModalOpen && <AboutModal onClose={toggleModal} />}
      <Chatbox />
    </>
  );
}

export default App;