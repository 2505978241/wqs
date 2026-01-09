// import React from 'react';
// import ReactDOM from 'react-dom/client';
// import { Provider } from 'react-redux';
// import { store } from './store';
// import Home from './page/one/Home';

// const root = ReactDOM.createRoot(document.getElementById('root'));
// root.render(
//   <Provider store={store}>
//     <Home />
//   </Provider>
// );
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// import './index.css'
import App from './App.jsx'
import { RouterProvider } from 'react-router-dom'
import router from './router/index.jsx'
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* <App />
     */}
     <RouterProvider router={router}/>
  </StrictMode>,
)
