import React, { useState } from 'react';
import { User, Mail, Building, IdCard, Briefcase, Phone, Lock, CheckCircle, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const SupervisorRegistration = () => {
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        company: '',
        employeeId: '',
        jobTitle: '',
        contactNumber: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        let filteredValue = value;

        // Filter phone number to only allow digits and limit to 10
        if (name === 'contactNumber') {
            filteredValue = value.replace(/\D/g, '').slice(0, 10);
        }

        setFormData({ ...formData, [name]: filteredValue });
        
        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // Name validation
        if (!formData.fullName.trim()) {
            newErrors.fullName = 'Full name is required';
        } else if (formData.fullName.length < 2) {
            newErrors.fullName = 'Name must be at least 2 characters';
        }

        // Email validation - allow specific domains
        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|co\.uk|lk|my\.sliit\.lk)$/;
        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (formData.email.endsWith('.')) {
            newErrors.email = 'Email cannot end with a dot';
        } else if (formData.email.includes('..')) {
            newErrors.email = 'Email cannot contain consecutive dots';
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address (.com, .co.uk, .lk, .my.sliit.lk)';
        }

        // Company validation
        if (!formData.company.trim()) {
            newErrors.company = 'Company name is required';
        }

        // Employee ID validation
        if (!formData.employeeId.trim()) {
            newErrors.employeeId = 'Employee ID is required';
        }

        // Job title validation
        if (!formData.jobTitle.trim()) {
            newErrors.jobTitle = 'Job title is required';
        }

        // Contact number validation - exactly 10 digits
        const phoneRegex = /^\d{10}$/;
        if (!formData.contactNumber.trim()) {
            newErrors.contactNumber = 'Contact number is required';
        } else if (!phoneRegex.test(formData.contactNumber.replace(/\D/g, ''))) {
            newErrors.contactNumber = 'Contact number must contain exactly 10 digits';
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        // Confirm password validation
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            toast.error('Please fix the errors in the form');
            return;
        }

        setSubmitting(true);
        try {
            // Register supervisor using the auth API
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: formData.fullName,
                    email: formData.email,
                    password: formData.password,
                    role: 'supervisor',
                    company: formData.company,
                    employeeId: formData.employeeId,
                    jobTitle: formData.jobTitle,
                    contactNumber: formData.contactNumber
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            // Store user data and token
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            toast.success('Supervisor registration successful! Redirecting to dashboard...');
            
            // Redirect to supervisor dashboard
            setTimeout(() => {
                navigate('/supervisor-dashboard');
            }, 1000);
            
        } catch (error) {
            toast.error(error.message || 'Registration failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
            {/* Background overlay with blur effect */}
            <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
            
            {/* Decorative elements */}
            <div className="absolute top-20 left-20 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>

            <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
                <div className="w-full max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                        
                        {/* Left Side - Brand and Info */}
                        <div className="text-white space-y-8 hidden lg:block">
                            <div className="space-y-6">
                                <div className="flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-xl flex items-center justify-center">
                                        <span className="text-2xl font-bold text-white">SN</span>
                                    </div>
                                    <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                                        Skill Nest
                                    </h1>
                                </div>
                                
                                <div className="space-y-4">
                                    <h2 className="text-4xl font-bold">
                                        Architect your<br />future identity
                                    </h2>
                                    <p className="text-slate-300 text-lg max-w-md">
                                        Join our platform as a supervisor and guide the next generation of talent in their professional journey.
                                    </p>
                                </div>
                            </div>

                            {/* Info Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                    <div className="w-12 h-12 bg-teal-500/20 rounded-xl flex items-center justify-center mb-4">
                                        <User className="w-6 h-6 text-teal-400" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">Professional Network</h3>
                                    <p className="text-slate-300 text-sm">Connect with talented interns and build meaningful relationships</p>
                                </div>
                                
                                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                                    <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center mb-4">
                                        <Building className="w-6 h-6 text-cyan-400" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">Industry Leadership</h3>
                                    <p className="text-slate-300 text-sm">Share your expertise and shape the future workforce</p>
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Registration Form */}
                        <div className="w-full max-w-md mx-auto">
                            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-slate-700/50 p-8 shadow-2xl">
                                {/* Back Button */}
                                <div className="mb-6">
                                    <Link 
                                        to="/connect-supervisor"
                                        className="inline-flex items-center text-slate-400 hover:text-white transition-colors"
                                    >
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back to Connect
                                    </Link>
                                </div>

                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-bold text-white mb-2">
                                        Supervisor Registration
                                    </h2>
                                    <p className="text-slate-400">
                                        Create your supervisor account
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {/* Full Name */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type="text"
                                                name="fullName"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="Enter your full name"
                                            />
                                        </div>
                                        {errors.fullName && <p className="text-red-500 text-xs">{errors.fullName}</p>}
                                    </div>

                                    {/* Email */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Official Company Email
                                        </label>
                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="supervisor@company.com"
                                            />
                                        </div>
                                        {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
                                    </div>

                                    {/* Company */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Company / Organization
                                        </label>
                                        <div className="relative">
                                            <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type="text"
                                                name="company"
                                                value={formData.company}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="Company name"
                                            />
                                        </div>
                                        {errors.company && <p className="text-red-500 text-xs">{errors.company}</p>}
                                    </div>

                                    {/* Employee ID */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Employee Reference ID
                                        </label>
                                        <div className="relative">
                                            <IdCard className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type="text"
                                                name="employeeId"
                                                value={formData.employeeId}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="Employee ID"
                                            />
                                        </div>
                                        {errors.employeeId && <p className="text-red-500 text-xs">{errors.employeeId}</p>}
                                    </div>

                                    {/* Job Title */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Job Title / Department
                                        </label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type="text"
                                                name="jobTitle"
                                                value={formData.jobTitle}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="Job title or department"
                                            />
                                        </div>
                                        {errors.jobTitle && <p className="text-red-500 text-xs">{errors.jobTitle}</p>}
                                    </div>

                                    {/* Contact Number */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Direct Contact Number
                                        </label>
                                        <div className="relative">
                                            <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type="tel"
                                                name="contactNumber"
                                                value={formData.contactNumber}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="10 digit phone number"
                                                maxLength={10}
                                            />
                                        </div>
                                        {errors.contactNumber && <p className="text-red-500 text-xs">{errors.contactNumber}</p>}
                                    </div>

                                    {/* Password */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Access Protocol (Password)
                                        </label>
                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-12 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="Create password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-white"
                                            >
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                                            Verify Protocol (Confirm Password)
                                        </label>
                                        <div className="relative">
                                            <CheckCircle className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                name="confirmPassword"
                                                value={formData.confirmPassword}
                                                onChange={handleChange}
                                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-12 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                placeholder="Confirm password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-white"
                                            >
                                                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                        {errors.confirmPassword && <p className="text-red-500 text-xs">{errors.confirmPassword}</p>}
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-teal-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                                    >
                                        {submitting ? (
                                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        ) : null}
                                        REGISTER SUPERVISOR
                                    </button>
                                </form>

                                {/* Login Link */}
                                <div className="mt-8 text-center">
                                    <p className="text-slate-400 text-sm">
                                        Already have an account?{' '}
                                        <Link to="/supervisor-login" className="text-teal-400 hover:text-teal-300 transition-colors font-medium">
                                            Sign In
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SupervisorRegistration;
