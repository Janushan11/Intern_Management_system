import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const NavDropdown = ({ label, items }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div 
            className="relative"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            <button className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-all ${isOpen ? 'bg-white/10 text-white' : 'text-white/80 hover:bg-white/5 hover:text-white'}`}>
                {label}
                <span className={`material-symbols-outlined text-[18px] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                    expand_more
                </span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 mt-1 w-52 bg-white rounded-2xl shadow-2xl overflow-hidden py-1.5 z-[60] border border-slate-100"
                    >
                        {items.map((item, idx) => (
                            <Link
                                key={idx}
                                to={item.to}
                                className="block px-6 py-2.5 text-[12px] font-bold text-slate-600 hover:bg-slate-50 hover:text-[#0F172A] transition-all"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NavDropdown;
