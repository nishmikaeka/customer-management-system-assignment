import { X, AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmModal({ isOpen, title, message, onConfirm, onCancel }: ConfirmModalProps) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal" style={{ maxWidth: 440, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                <div className="modal-body" style={{ padding: '40px 32px 32px' }}>
                    <div style={{ 
                        width: 64, 
                        height: 64, 
                        borderRadius: 20, 
                        background: '#fef2f2', 
                        color: '#ef4444', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        margin: '0 auto 24px'
                    }}>
                        <AlertTriangle size={32} />
                    </div>
                    
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 12, color: '#111827' }}>{title}</h2>
                    <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, fontSize: '15px' }}>{message}</p>
                </div>
                
                <div className="modal-footer" style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: 12, 
                    padding: '0 32px 32px',
                    background: 'white',
                    border: 'none'
                }}>
                    <button className="btn btn-primary" style={{ background: '#ef4444', height: 48, justifyContent: 'center' }} onClick={onConfirm}>
                        Yes, Delete Record
                    </button>
                    <button className="btn btn-secondary" style={{ height: 48, justifyContent: 'center', border: 'none' }} onClick={onCancel}>
                        No, Keep it
                    </button>
                </div>
            </div>
        </div>
    );
}
