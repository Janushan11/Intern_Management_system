            <div className="mt-8 print:hidden">
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                    <button
                        onClick={() => setShowCustomizationPanel((prev) => !prev)}
                        className="w-full px-7 xl:px-8 py-6 bg-[#F8FAFC] border-b border-slate-100 flex items-center justify-between gap-4 text-left"
                    >
                        <div>
                            <p className="text-[0.75rem] font-black uppercase tracking-[0.24em] text-slate-400">Customization & Export</p>
                            <h3 className="text-xl font-black text-slate-900 mt-2">Builder settings, styling, visibility, order, and export controls</h3>
                            <p className="text-sm font-medium text-slate-500 mt-2">These controls are secondary to the main writing workflow, so they now live below the primary form + preview workspace.</p>
                        </div>
                        <span className="material-symbols-outlined text-[28px] text-slate-400">{showCustomizationPanel ? 'expand_less' : 'expand_more'}</span>
                    </button>

                    {showCustomizationPanel && (
                        <div className="p-7 xl:p-8 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                                <div className="space-y-6">
                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Template</label>
                                            <select value={builderSettings.selectedTemplate} onChange={(e) => updateBuilderSetting('selectedTemplate', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                {TEMPLATE_OPTIONS.map((option) => (
                                                    <option key={option.value} value={option.value}>{option.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">CV Mode</label>
                                            <select
                                                value={builderSettings.cvMode}
                                                onChange={(e) => {
                                                    const nextMode = e.target.value;
                                                    updateBuilderSetting('cvMode', nextMode);
                                                    updateBuilderSetting('sectionOrder', getModePreset(nextMode).sectionOrder);
                                                }}
                                                className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none"
                                            >
                                                {CV_MODE_OPTIONS.map((option) => (
                                                    <option key={option.value} value={option.value}>{option.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Export Filename</label>
                                            <input value={builderSettings.exportFileName} onChange={(e) => updateBuilderSetting('exportFileName', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none" placeholder="Janushan_Internship_Resume" />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Font</label>
                                            <select value={builderSettings.fontFamily} onChange={(e) => updateBuilderSetting('fontFamily', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                {FONT_OPTIONS.map((option) => (
                                                    <option key={option.value} value={option.value}>{option.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Heading Size</label>
                                            <input type="range" min="12" max="18" value={builderSettings.headingFontSize} onChange={(e) => updateBuilderSetting('headingFontSize', Number(e.target.value))} className="w-full accent-slate-900" />
                                            <p className="text-xs font-bold text-slate-400">{builderSettings.headingFontSize}px</p>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Body Size</label>
                                            <input type="range" min="9" max="13" value={builderSettings.bodyFontSize} onChange={(e) => updateBuilderSetting('bodyFontSize', Number(e.target.value))} className="w-full accent-slate-900" />
                                            <p className="text-xs font-bold text-slate-400">{builderSettings.bodyFontSize}px</p>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Page / Mode</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <select value={builderSettings.pageSize} onChange={(e) => updateBuilderSetting('pageSize', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                    {PAGE_SIZE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                                </select>
                                                <select value={builderSettings.exportMode} onChange={(e) => updateBuilderSetting('exportMode', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                    {EXPORT_MODE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
                                        <div className="space-y-3">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Theme Color</label>
                                            <div className="flex flex-wrap items-center gap-3">
                                                {colors.map((color) => (
                                                    <button
                                                        key={color.hex}
                                                        onClick={() => setThemeColor(color.hex)}
                                                        className={`w-10 h-10 rounded-full border-4 transition-all ${themeColor === color.hex ? 'border-slate-900 scale-110' : 'border-white shadow-md'}`}
                                                        style={{ backgroundColor: color.hex }}
                                                        title={color.name}
                                                    />
                                                ))}
                                                <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-600">
                                                    Custom
                                                    <input type="color" value={builderSettings.customThemeColor} onChange={(e) => { updateBuilderSetting('themeColor', 'custom'); updateBuilderSetting('customThemeColor', e.target.value); }} />
                                                </label>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Preview & Export</label>
                                            <div className="flex flex-wrap gap-2">
                                                <button onClick={() => updateBuilderSetting('previewZoom', Math.max(0.7, Number((builderSettings.previewZoom - 0.1).toFixed(2))))} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Zoom Out</button>
                                                <button onClick={() => updateBuilderSetting('previewZoom', Math.min(1.4, Number((builderSettings.previewZoom + 0.1).toFixed(2))))} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Zoom In</button>
                                                <button onClick={() => updateBuilderSetting('previewZoom', 1)} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Fit</button>
                                                <button onClick={handlePrint} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Print</button>
                                                <button onClick={handleJsonExport} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">JSON</button>
                                                <button onClick={handleTxtExport} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">TXT</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-4">
                                    <div className="rounded-[28px] bg-slate-50 p-5 border border-slate-100">
                                        <div className="flex items-center justify-between gap-3 mb-4">
                                            <div>
                                                <p className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Section Visibility</p>
                                                <h3 className="text-base font-black text-slate-900 mt-2">Show or hide sections</h3>
                                            </div>
                                            <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{visibleOrderedSections.length} active</span>
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <label className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-bold text-slate-700">
                                                Profile Photo
                                                <input type="checkbox" checked={builderSettings.sectionVisibility.profilePhoto} onChange={(e) => updateSectionVisibility('profilePhoto', e.target.checked)} />
                                            </label>
                                            {SECTION_METADATA.map((section) => (
                                                <label key={section.id} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-bold text-slate-700">
                                                    {section.label}
                                                    <input type="checkbox" checked={builderSettings.sectionVisibility[section.id]} onChange={(e) => updateSectionVisibility(section.id, e.target.checked)} />
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="rounded-[28px] bg-slate-50 p-5 border border-slate-100">
                                        <div className="flex items-center justify-between gap-3 mb-4">
                                            <div>
                                                <p className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Section Order</p>
                                                <h3 className="text-base font-black text-slate-900 mt-2">Move sections up or down</h3>
                                            </div>
                                            <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{getModePreset(builderSettings.cvMode).label}</span>
                                        </div>
                                        <div className="space-y-3">
                                            {builderSettings.sectionOrder.map((sectionId) => {
                                                const section = SECTION_METADATA.find((entry) => entry.id === sectionId);
                                                return (
                                                    <div key={sectionId} className="rounded-2xl border border-slate-100 bg-white px-4 py-3 flex items-center justify-between gap-3">
                                                        <div>
                                                            <p className="text-sm font-black text-slate-800">{section?.label || sectionId}</p>
                                                            <p className="text-xs font-medium text-slate-400">{hasRenderableSectionData(formData, sectionId) ? 'Has content' : 'Hidden until filled'}</p>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button onClick={() => moveSectionOrder(sectionId, 'up')} className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"><span className="material-symbols-outlined text-[18px]">arrow_upward</span></button>
                                                            <button onClick={() => moveSectionOrder(sectionId, 'down')} className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"><span className="material-symbols-outlined text-[18px]">arrow_downward</span></button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CVBuilder;
