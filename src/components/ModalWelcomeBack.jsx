import React from 'react';

const ModalWelcomeBack = ({ onContinue }) => (
  <div className="modal-backdrop">
    <div className="modal">
      <h2>Welcome Back!</h2>
      <p>You have an unfinished session.</p>
      <button onClick={onContinue}>Continue</button>
    </div>
  </div>
);

export default ModalWelcomeBack;
