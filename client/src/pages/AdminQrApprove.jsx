import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { approveAdminQrSession, getAdminQrApprovalDetails } from '../services/api';

const AdminQrApprove = () => {
    const { approveToken } = useParams();
    const [loading, setLoading] = useState(true);
    const [approving, setApproving] = useState(false);
    const [session, setSession] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const loadSession = async () => {
            try {
                const { data } = await getAdminQrApprovalDetails(approveToken);
                setSession(data);
                setMessage(data.status === 'approved' ? 'This browser sign-in was already approved.' : '');
            } catch (err) {
                setError(err.response?.data?.message || 'Unable to load this QR approval session.');
            } finally {
                setLoading(false);
            }
        };

        loadSession();
    }, [approveToken]);

    const handleApprove = async () => {
        setApproving(true);
        setError('');

        try {
            const { data } = await approveAdminQrSession(approveToken);
            setSession((current) => current ? { ...current, status: 'approved' } : current);
            setMessage(data.message);
        } catch (err) {
            setError(err.response?.data?.message || 'Approval failed.');
        } finally {
            setApproving(false);
        }
    };

    return (
        <div className="min-h-screen bg-[linear-gradient(135deg,#0b1730_0%,#0f172a_45%,#111c3a_100%)] px-4 py-10 text-white sm:px-6 lg:px-8">
            <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-xl items-center justify-center">
                <div className="w-full rounded-[2rem] border border-white/10 bg-white/10 p-8 shadow-2xl backdrop-blur-xl">
                    <p className="text-xs font-black uppercase tracking-[0.3em] text-teal-300">Skill Nest Admin QR</p>
                    <h1 className="mt-4 text-3xl font-black tracking-tight">Approve desktop sign-in</h1>

                    {loading ? (
                        <p className="mt-6 text-sm text-slate-300">Loading approval request...</p>
                    ) : error ? (
                        <div className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-100">
                            {error}
                        </div>
                    ) : (
                        <>
                            <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-slate-950/20 p-5">
                                <p className="text-xs font-black uppercase tracking-[0.25em] text-slate-300">Admin account</p>
                                <p className="mt-3 text-xl font-black">{session?.admin?.name}</p>
                                <p className="mt-1 text-sm text-slate-300">{session?.admin?.email}</p>
                                <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-teal-300">
                                    Status: {session?.status}
                                </p>
                            </div>

                            {message && (
                                <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                                    {message}
                                </div>
                            )}

                            {session?.status !== 'approved' && (
                                <button
                                    type="button"
                                    onClick={handleApprove}
                                    disabled={approving}
                                    className="mt-6 w-full rounded-2xl bg-teal-400 px-5 py-4 text-sm font-black uppercase tracking-[0.2em] text-slate-950 transition-all hover:bg-teal-300 disabled:opacity-70"
                                >
                                    {approving ? 'Approving...' : 'Approve Sign-In'}
                                </button>
                            )}

                            <p className="mt-5 text-sm text-slate-300">
                                This prototype flow is for local testing. After approval, the desktop browser will complete the admin login automatically.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminQrApprove;
