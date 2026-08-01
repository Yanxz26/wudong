import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { App as AntApp } from 'antd';
import AppRouter from './router';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AntApp>
        <AppRouter />
      </AntApp>
    </BrowserRouter>
  );
};

export default App;
