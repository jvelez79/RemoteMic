import React from 'react';
import { useAppStore } from '../store/appStore';

export function PairingDialog(): React.ReactElement {
  const { pairingCode, setShowPairingDialog } = useAppStore();

  const handleClose = () => {
    setShowPairingDialog(false);
  };

  return (
    <div className="pairing-dialog-overlay" onClick={handleClose}>
      <div className="pairing-dialog" onClick={(e) => e.stopPropagation()}>
        <h2>Pairing Code</h2>
        {pairingCode ? (
          <>
            <div className="pairing-code">{pairingCode}</div>
            <p>Enter this code on your mobile device to connect</p>
          </>
        ) : (
          <p>Generating code...</p>
        )}
        <button className="close-btn" onClick={handleClose}>
          Close
        </button>
      </div>
    </div>
  );
}
