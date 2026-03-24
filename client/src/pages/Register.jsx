import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import registerVideo from '../assets/Animated_Interview_GIF_Ready.mp4';
import { useAuth } from '../context/AuthContext';
import { register as apiRegister } from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';
import { PUBLIC_REGISTRATION_ROLE_OPTIONS, ROLES, getDashboardRoute } from '../utils/authRoles';

const INITIAL_FORM_DATA = {
    fullName: '',
    email: '',
    phone: '',
    role: '',
    organization: '',
    jobTitle: '',
    university: '',
    degreeField: '',
    academicYear: '',
    department: '',
    areaOfSupervision: '',
    workLocation: '',
    hrDepartment: '',
    companyAddress: '',
    industryType: '',
    password: '',
    confirmPassword: '',
};

const Register = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [videoAvailable, setVideoAvailable] = useState(true);
    const [formData, setFormData] = useState(INITIAL_FORM_DATA);

    const isInternRegistration = formData.role === ROLES.INTERN;
    const isSupervisorRegistration = formData.role === ROLES.SUPERVISOR;
    const isHrRegistration = formData.role === ROLES.HR;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setFieldErrors((prev) => {
            if (!prev[name]) return prev;
            const next = { ...prev };
            delete next[name];
            return next;
        });
    };

    const validateForm = () => {
        const nextErrors = {};

        if (!formData.fullName.trim()) nextErrors.fullName = 'Full name is required.';
        if (!formData.email.trim()) nextErrors.email = 'Email is required.';
        if (!formData.phone.trim()) nextErrors.phone = 'Phone number is required.';
        if (!formData.role) nextErrors.role = 'Please select a role.';
        if (!formData.password) nextErrors.password = 'Password is required.';
        if (!formData.confirmPassword) nextErrors.confirmPassword = 'Please confirm your password.';

        if (formData.password && formData.confirmPassword && formData.password !== formData.confirmPassword) {
            nextErrors.confirmPassword = 'Password and confirm password must match.';
        }

        if (isInternRegistration) {
            if (!formData.university.trim()) nextErrors.university = 'University / Institute is required.';
            if (!formData.degreeField.trim()) nextErrors.degreeField = 'Degree / Field of Study is required.';
            if (!formData.academicYear.trim()) nextErrors.academicYear = 'Academic Year is required.';
        }

        if (isSupervisorRegistration) {
            if (!formData.organization.trim()) nextErrors.organization = 'Organization is required.';
            if (!formData.department.trim()) nextErrors.department = 'Department is required.';
            if (!formData.areaOfSupervision.trim()) nextErrors.areaOfSupervision = 'Area of Supervision is required.';
            if (!formData.workLocation.trim()) nextErrors.workLocation = 'Work Location is required.';
        }

        if (isHrRegistration) {
            if (!formData.organization.trim()) nextErrors.organization = 'Organization is required.';
            if (!formData.hrDepartment.trim()) nextErrors.hrDepartment = 'HR Department is required.';
            if (!formData.companyAddress.trim()) nextErrors.companyAddress = 'Company Address is required.';
            if (!formData.industryType.trim()) nextErrors.industryType = 'Industry Type is required.';
        }

        return nextErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const nextErrors = validateForm();
        setFieldErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            setError('Please review the highlighted fields and try again.');
            notifyWarning('Please complete the required fields for the selected role.', 'Check your form');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const payload = {
                name: formData.fullName.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                password: formData.password,
                role: formData.role,
                organization: formData.organization.trim(),
                university: formData.university.trim(),
                degreeField: formData.degreeField.trim(),
                academicYear: formData.academicYear.trim(),
                department: formData.department.trim(),
                areaOfSupervision: formData.areaOfSupervision.trim(),
                workLocation: formData.workLocation.trim(),
                hrDepartment: formData.hrDepartment.trim(),
                companyAddress: formData.companyAddress.trim(),
                industryType: formData.industryType.trim(),
            };

            const { data } = await apiRegister(payload);
            login(data);
            notifySuccess('Your account has been created and signed in successfully.', 'Registration successful');
            navigate(getDashboardRoute(data.role), { replace: true });
        } catch (err) {
            const message = err.response?.data?.message || 'Registration failed';
            setError(message);
            notifyError(message, 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const getFieldClass = (fieldName) =>
        `w-full pl-11 pr-5 py-3.5 bg-black/20 border rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm ${
            fieldErrors[fieldName]
                ? 'border-rose-400/70 focus:border-rose-300'
                : 'border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5'
        }`;

    const renderFieldError = (fieldName) =>
        fieldErrors[fieldName] ? <p className="mt-2 text-[11px] font-bold text-rose-300">{fieldErrors[fieldName]}</p> : null;

    const renderInput = ({ name, label, icon, placeholder, type = 'text', required = false, value }) => (
        <div className="space-y-2 relative">
            <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">
                {label}
                {required ? ' *' : ''}
            </label>
            <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">
                    {icon}
                </span>
                <input
                    type={type}
                    name={name}
                    placeholder={placeholder}
                    value={value ?? formData[name]}
                    onChange={handleChange}
                    required={required}
                    className={getFieldClass(name)}
                />
            </div>
            {renderFieldError(name)}
        </div>
    );

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#0F172A] flex items-center justify-center p-4 md:p-8">
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(20,184,166,0.16),transparent_28%),radial-gradient(circle_at_78%_14%,rgba(56,189,248,0.12),transparent_24%),radial-gradient(circle_at_68%_82%,rgba(45,212,191,0.10),transparent_28%),linear-gradient(145deg,#091427_0%,#0f172a_48%,#121f3b_100%)]"></div>
                <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-teal-500/10 blur-[120px]"></div>
                <div className="absolute right-10 top-10 h-80 w-80 rounded-full bg-cyan-400/10 blur-[140px]"></div>
                <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-emerald-400/10 blur-[130px]"></div>
                {videoAvailable && (
                    <video
                        src={registerVideo}
                        autoPlay
                        loop
                        muted
                        playsInline
                        onError={() => setVideoAvailable(false)}
                        className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-screen"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-tl from-[#0B1730]/95 via-[#0F172A]/85 to-[#14B8A6]/20 backdrop-blur-[4px]"></div>
            </div>

            <div className="relative z-10 w-full max-w-7xl flex flex-col xl:flex-row items-center justify-between gap-12 xl:gap-20 h-full">
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="flex-1 text-center xl:text-left text-white hidden lg:flex flex-col justify-center"
                >
                    <div className="inline-flex items-center gap-3 mb-8 bg-white/10 px-5 py-2.5 rounded-2xl backdrop-blur-md border border-white/10 xl:self-start self-center">
                        <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/30">
                            <span className="material-symbols-outlined text-[24px] text-white">architecture</span>
                        </div>
                        <span className="text-xl font-black tracking-tight uppercase">Skill Nest</span>
                    </div>

                    <h1 className="text-5xl lg:text-6xl xl:text-7xl font-black leading-[1.1] tracking-tight mb-6">
                        Architect your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">future identity.</span>
                    </h1>

                    <p className="text-lg text-slate-300 font-medium leading-relaxed xl:max-w-lg max-w-2xl mx-auto xl:mx-0 mb-12">
                        Join an elite ecosystem of interns and industry leaders. Manage your progress, showcase your impact, and curate your career path with precision.
                    </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="w-full max-w-[800px] xl:max-w-[760px] shrink-0"
                >
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-8 md:p-10 rounded-[2.5rem] shadow-2xl shadow-black/60 relative overflow-hidden group">
                        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-400/50 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700"></div>

                        <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center">
                                <span className="material-symbols-outlined text-[24px] text-white">architecture</span>
                            </div>
                            <span className="text-xl font-black tracking-tight text-white uppercase">Skill Nest</span>
                        </div>

                        <header className="mb-8 text-center md:text-left text-white">
                            <h2 className="text-3xl font-black tracking-tight mb-2">Create Account</h2>
                            <p className="text-slate-300 font-medium text-sm">Start your curated internship journey today.</p>
                        </header>

                        {error && (
                            <p className="mb-6 text-rose-300 font-bold bg-rose-500/20 px-4 py-3 rounded-xl border border-rose-500/30 text-sm backdrop-blur-md">
                                {error}
                            </p>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {renderInput({
                                    name: 'fullName',
                                    label: 'Full Name',
                                    icon: 'person',
                                    placeholder: 'John Doe',
                                    required: true,
                                })}

                                {renderInput({
                                    name: 'email',
                                    label: 'Email',
                                    icon: 'mail',
                                    placeholder: 'john@example.com',
                                    type: 'email',
                                    required: true,
                                })}

                                {renderInput({
                                    name: 'phone',
                                    label: 'Phone Number',
                                    icon: 'call',
                                    placeholder: '+94 77 000 0000',
                                    type: 'tel',
                                    required: true,
                                })}

                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Role *</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">work</span>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            required
                                            className={`w-full pl-11 pr-10 py-3.5 bg-black/20 border rounded-2xl text-white font-semibold transition-all appearance-none cursor-pointer outline-none text-sm ${
                                                fieldErrors.role
                                                    ? 'border-rose-400/70'
                                                    : 'border-white/10 hover:border-white/20 focus:border-teal-500/50'
                                            }`}
                                        >
                                            <option value="" disabled style={{ color: '#0f172a', backgroundColor: '#ffffff' }}>
                                                Select Role
                                            </option>
                                            {PUBLIC_REGISTRATION_ROLE_OPTIONS.map((roleOption) => (
                                                <option
                                                    key={roleOption.value}
                                                    value={roleOption.value}
                                                    style={{ color: '#0f172a', backgroundColor: '#ffffff' }}
                                                >
                                                    {roleOption.label}
                                                </option>
                                            ))}
                                        </select>
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[20px] pointer-events-none">
                                            expand_more
                                        </span>
                                    </div>
                                    {renderFieldError('role')}
                                </div>

                                {renderInput({
                                    name: isInternRegistration ? 'university' : 'organization',
                                    label: isInternRegistration ? 'University / Institute' : 'Organization',
                                    icon: isInternRegistration ? 'school' : 'business',
                                    placeholder: isInternRegistration ? 'University of Colombo' : 'Acme HR Division',
                                    required: Boolean(formData.role),
                                })}

                                {isInternRegistration && renderInput({
                                    name: 'degreeField',
                                    label: 'Degree / Field of Study',
                                    icon: 'badge',
                                    placeholder: 'BSc in Software Engineering',
                                    required: true,
                                })}

                                {isInternRegistration && renderInput({
                                    name: 'academicYear',
                                    label: 'Academic Year',
                                    icon: 'calendar_month',
                                    placeholder: '3rd Year',
                                    required: true,
                                })}

                                {isSupervisorRegistration && renderInput({
                                    name: 'department',
                                    label: 'Department',
                                    icon: 'apartment',
                                    placeholder: 'Engineering Department',
                                    required: true,
                                })}

                                {isHrRegistration && renderInput({
                                    name: 'hrDepartment',
                                    label: 'HR Department',
                                    icon: 'groups',
                                    placeholder: 'Talent Acquisition',
                                    required: true,
                                })}

                                {isSupervisorRegistration && renderInput({
                                    name: 'areaOfSupervision',
                                    label: 'Area of Supervision',
                                    icon: 'visibility',
                                    placeholder: 'Software Engineering Interns',
                                    required: true,
                                })}

                                {isSupervisorRegistration && renderInput({
                                    name: 'workLocation',
                                    label: 'Work Location',
                                    icon: 'location_on',
                                    placeholder: 'Colombo HQ',
                                    required: true,
                                })}

                                {isHrRegistration && renderInput({
                                    name: 'companyAddress',
                                    label: 'Company Address',
                                    icon: 'location_city',
                                    placeholder: 'No. 12, Galle Road, Colombo',
                                    required: true,
                                })}

                                {isHrRegistration && renderInput({
                                    name: 'industryType',
                                    label: 'Industry Type',
                                    icon: 'factory',
                                    placeholder: 'Information Technology',
                                    required: true,
                                })}

                                {renderInput({
                                    name: 'password',
                                    label: 'Password',
                                    icon: 'lock',
                                    placeholder: 'Enter your password',
                                    type: 'password',
                                    required: true,
                                })}

                                {renderInput({
                                    name: 'confirmPassword',
                                    label: 'Confirm Password',
                                    icon: 'check_circle',
                                    placeholder: 'Confirm your password',
                                    type: 'password',
                                    required: true,
                                })}
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-teal-500 text-slate-900 rounded-2xl text-[14px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(20,184,166,0.2)] hover:bg-teal-400 hover:shadow-[0_0_30px_rgba(20,184,166,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-3 mt-6 disabled:opacity-70 border border-teal-400/50"
                            >
                                {loading ? 'Processing...' : 'Establish Identity'}
                                <span className="material-symbols-outlined text-[20px]">person_add</span>
                            </button>
                        </form>

                        <footer className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
                            <p className="text-slate-300 font-medium text-sm">Already have an account?</p>
                            <Link to="/login" className="w-full md:w-auto">
                                <button className="w-full md:w-auto px-8 py-3.5 bg-white/5 border border-white/10 text-white rounded-2xl text-[12px] font-black uppercase tracking-widest hover:bg-white/10 transition-all focus:ring-4 focus:ring-white/5 outline-none">
                                    Sign In Instead
                                </button>
                            </Link>
                        </footer>
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold tracking-widest text-center mt-6">
                        © 2026 SKILL NEST INTERNSHIP MANAGEMENT. ALL RIGHTS RESERVED.
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;
