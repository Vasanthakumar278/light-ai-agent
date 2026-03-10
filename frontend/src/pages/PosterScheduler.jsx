import React, { useState, useEffect, useRef } from 'react';

const API = 'http://localhost:5000/api/poster-scheduler';

export default function PosterScheduler() {
    const [files, setFiles] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [uploadTime, setUploadTime] = useState('');
    const [statusData, setStatusData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef(null);

    useEffect(() => {
        fetchStatus();
        const id = setInterval(fetchStatus, 5000);
        return () => clearInterval(id);
    }, []);

    const fetchStatus = async () => {
        try {
            const res = await fetch(`${API}/status`);
            const data = await res.json();
            setStatusData(data);
        } catch { /* silent */ }
    };

    const handleFiles = (selected) => {
        const arr = Array.from(selected);
        if (arr.length !== 7) {
            setError('Please select exactly 7 images.');
            setFiles([]); setPreviews([]);
            return;
        }
        setError('');
        setFiles(arr);
        setPreviews(arr.map(f => URL.createObjectURL(f)));
    };

    const handleDrop = (e) => {
        e.preventDefault(); setDragging(false);
        handleFiles(e.dataTransfer.files);
    };

    const removeFile = (i) => {
        const nf = files.filter((_, idx) => idx !== i);
        const np = previews.filter((_, idx) => idx !== i);
        setFiles(nf); setPreviews(np);
        if (nf.length !== 7) setError('Please select exactly 7 images.');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (files.length !== 7) { setError('Exactly 7 images are required.'); return; }
        if (!startDate || !uploadTime) { setError('Start Date and Upload Time are required.'); return; }

        setLoading(true); setError(''); setSuccess('');

        const formData = new FormData();
        formData.append('startDate', startDate);
        formData.append('uploadTime', uploadTime);
        files.forEach(f => formData.append('images', f));

        try {
            const res = await fetch(`${API}/schedule`, { method: 'POST', body: formData });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Something went wrong');
            setStatusData(data.schedule);
            setFiles([]); setPreviews([]);
            setSuccess('Campaign scheduled successfully! Posts will go live as per your schedule.');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const hasActiveSchedule = statusData?.active;
    const completedCount = statusData?.images?.filter(i => i.status === 'Posted' || i.status === 'Completed').length || 0;

    return (
        <div className="page-content">
            {/* Page Header */}
            <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                    <h1 className="page-title">AI Poster Scheduler</h1>
                    <p className="page-subtitle">Automatically generate and schedule your 7-day advertising campaign</p>
                </div>
                {hasActiveSchedule && (
                    <span className="badge badge-green" style={{ fontSize: '0.75rem', padding: '6px 12px' }}>
                        <span className="status-dot active" style={{ marginRight: 5 }} />
                        Campaign Running
                    </span>
                )}
            </div>

            {/* Notifications */}
            {error && <div className="notification-bar error" style={{ marginBottom: 20 }}><AlertIcon />{error}</div>}
            {success && <div className="notification-bar success" style={{ marginBottom: 20 }}><CheckIcon />{success}</div>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                {/* ── Left Column: Form ── */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                    {/* --- Step 1: Image Upload --- */}
                    <div className="section-panel">
                        <div className="section-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <StepBadge n={1} done={files.length === 7} />
                                <span className="section-title">Upload 7 Images</span>
                            </div>
                            {files.length > 0 && (
                                <span className={`badge ${files.length === 7 ? 'badge-green' : 'badge-yellow'}`}>
                                    {files.length} / 7
                                </span>
                            )}
                        </div>
                        <div className="section-body">
                            {/* Drop Zone */}
                            <div
                                style={{
                                    border: `2px dashed ${dragging ? 'var(--accent)' : 'var(--border-mid)'}`,
                                    borderRadius: 10, padding: '32px 20px',
                                    textAlign: 'center', cursor: 'pointer',
                                    background: dragging ? 'var(--accent-light)' : 'var(--bg-app)',
                                    transition: 'all 0.2s',
                                }}
                                onClick={() => inputRef.current?.click()}
                                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                                onDragLeave={() => setDragging(false)}
                                onDrop={handleDrop}
                            >
                                <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border-mid)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', color: 'var(--text-muted)' }}>
                                    <UploadIcon />
                                </div>
                                <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 4 }}>
                                    Click to select or drag & drop
                                </p>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Exactly 7 images required (JPG, PNG, WebP)
                                </p>
                                <input
                                    ref={inputRef}
                                    type="file" multiple accept="image/*"
                                    style={{ display: 'none' }}
                                    onChange={e => handleFiles(e.target.files)}
                                />
                            </div>

                            {/* Thumbnails */}
                            {previews.length > 0 && (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 16 }}>
                                    {previews.map((src, i) => (
                                        <div key={i} style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', aspectRatio: '1', border: '1px solid var(--border)', background: 'var(--bg-app)' }}>
                                            <img src={src} alt={`Day ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.5)', padding: '3px 6px' }}>
                                                <span style={{ color: '#fff', fontSize: '0.65rem', fontWeight: 700 }}>Day {i + 1}</span>
                                            </div>
                                            <button
                                                onClick={() => removeFile(i)}
                                                style={{ position: 'absolute', top: 4, right: 4, width: 18, height: 18, borderRadius: '50%', background: 'rgba(220,38,38,0.85)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', padding: 0 }}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                    {/* Placeholder slots */}
                                    {Array.from({ length: Math.max(0, 7 - previews.length) }).map((_, i) => (
                                        <div key={`ph_${i}`} style={{ borderRadius: 8, aspectRatio: '1', border: '2px dashed var(--border)', background: 'var(--bg-app)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Day {previews.length + i + 1}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* --- Step 2: Schedule Settings --- */}
                    <div className="section-panel">
                        <div className="section-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <StepBadge n={2} done={!!startDate && !!uploadTime} />
                                <span className="section-title">Schedule Settings</span>
                            </div>
                        </div>
                        <div className="section-body">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Start Date</label>
                                    <input
                                        type="date"
                                        className="input-field"
                                        value={startDate}
                                        onChange={e => setStartDate(e.target.value)}
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label className="form-label">Publish Time (daily)</label>
                                    <input
                                        type="time"
                                        className="input-field"
                                        value={uploadTime}
                                        onChange={e => setUploadTime(e.target.value)}
                                    />
                                </div>
                            </div>
                            {startDate && uploadTime && (
                                <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--bg-app)', border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <CalendarIcon size={14} />
                                    Posts will run daily from <strong style={{ color: 'var(--text-primary)', margin: '0 4px' }}>{new Date(startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</strong> at <strong style={{ color: 'var(--text-primary)', margin: '0 4px' }}>{uploadTime}</strong> for 7 days.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* --- Submit --- */}
                    <button
                        onClick={handleSubmit}
                        className="btn btn-primary btn-lg"
                        disabled={loading || files.length !== 7 || !startDate || !uploadTime || hasActiveSchedule}
                        style={{ width: '100%', justifyContent: 'center' }}
                    >
                        {loading ? (
                            <>
                                <span className="spinner" style={{ borderTopColor: '#fff', marginRight: 4 }} />
                                Generating Posters...
                            </>
                        ) : hasActiveSchedule ? (
                            <><BroadcastIcon /> Campaign Is Running</>
                        ) : (
                            <><SparkleIcon /> Generate & Schedule Campaign</>
                        )}
                    </button>
                </div>

                {/* ── Right Column: Status ── */}
                <div>
                    <div className="section-panel" style={{ height: '100%' }}>
                        <div className="section-header">
                            <span className="section-title">Campaign Status</span>
                            {statusData?.active ? (
                                <span className="badge badge-green"><span className="status-dot active" style={{ marginRight: 4 }} />Live</span>
                            ) : (
                                <span className="badge badge-gray">Idle</span>
                            )}
                        </div>

                        {!statusData || (!statusData.active && (!statusData.images || statusData.images.length === 0)) ? (
                            <div className="empty-state">
                                <CalendarEmptyIcon />
                                <h3>No Active Campaign</h3>
                                <p>Upload 7 images, set a schedule, and click Generate to start your 7-day campaign.</p>
                            </div>
                        ) : (
                            <div className="section-body">
                                {/* Meta info */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
                                    <MetaMini label="Start Date" value={new Date(statusData.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
                                    <MetaMini label="Time" value={statusData.uploadTime} />
                                    <MetaMini label="Progress" value={`${completedCount} / 7 days`} />
                                </div>

                                {/* Progress bar */}
                                <div style={{ marginBottom: 20 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Overall Progress</span>
                                        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary)' }}>{Math.round((completedCount / 7) * 100)}%</span>
                                    </div>
                                    <div className="progress-bar">
                                        <div className="progress-fill" style={{ width: `${(completedCount / 7) * 100}%`, background: statusData.active ? 'var(--green)' : 'var(--text-primary)' }} />
                                    </div>
                                </div>

                                {/* Day Cards */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {statusData.images.map((img) => {
                                        const isPosted = img.status === 'Posted' || img.status === 'Completed';
                                        const isGenerated = img.status === 'Generated';
                                        return (
                                            <div key={img.day} style={{
                                                display: 'flex', alignItems: 'center', gap: 14,
                                                padding: '12px 16px',
                                                background: 'var(--bg-card)', border: '1px solid var(--border)',
                                                borderRadius: 10,
                                                borderLeft: `3px solid ${isPosted ? 'var(--green)' : isGenerated ? 'var(--accent)' : 'var(--border-mid)'}`,
                                            }}>
                                                {img.generatedPath ? (
                                                    <img
                                                        src={`http://localhost:5000${img.generatedPath}`}
                                                        alt={`Day ${img.day}`}
                                                        style={{ width: 42, height: 42, borderRadius: 7, objectFit: 'cover', border: '1px solid var(--border)', flexShrink: 0 }}
                                                        onError={e => { e.currentTarget.style.display = 'none'; }}
                                                    />
                                                ) : (
                                                    <div style={{ width: 42, height: 42, borderRadius: 7, background: 'var(--bg-input)', border: '1px solid var(--border)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                                        <ImageIcon size={18} />
                                                    </div>
                                                )}
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontWeight: 600, fontSize: '0.865rem', color: 'var(--text-primary)' }}>Day {img.day}</div>
                                                    <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{img.originalName}</div>
                                                </div>
                                                <span className={`badge ${isPosted ? 'badge-green' : isGenerated ? 'badge-blue' : 'badge-gray'}`}>
                                                    {img.status}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ── Small helpers ── */
function StepBadge({ n, done }) {
    return (
        <div style={{
            width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: done ? 'var(--green)' : 'var(--bg-input)',
            border: `1px solid ${done ? 'var(--green)' : 'var(--border-mid)'}`,
            color: done ? '#fff' : 'var(--text-muted)',
            fontSize: '0.72rem', fontWeight: 700,
        }}>
            {done ? <CheckIcon size={12} /> : n}
        </div>
    );
}

function MetaMini({ label, value }) {
    return (
        <div style={{ background: 'var(--bg-app)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 12px' }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{label}</div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{value}</div>
        </div>
    );
}

/* ── SVG Icons ── */
function UploadIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>; }
function CheckIcon({ size = 16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>; }
function AlertIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>; }
function SparkleIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L9.1 9.1 2 12l7.1 2.9L12 22l2.9-7.1L22 12l-7.1-2.9L12 2z" /></svg>; }
function BroadcastIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="2" /><path d="M16.24 7.76a6 6 0 0 1 0 8.49" /><path d="M7.76 7.76a6 6 0 0 0 0 8.49" /></svg>; }
function CalendarIcon({ size = 16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>; }
function ImageIcon({ size = 20 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>; }
function CalendarEmptyIcon() { return <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3 }}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>; }
