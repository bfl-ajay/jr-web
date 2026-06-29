import React, { useState } from 'react';

export default function ReportDesigner({ initialData, onSave, onCancel, isLoading }) {
  const [activeTab, setActiveTab] = useState('visual'); // 'visual' or 'xml'
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    title: initialData?.title || '',
    subtitle: initialData?.subtitle || '',
    columns: initialData?.columns || [{ name: 'Column 1', type: 'text' }],
    dataSource: initialData?.dataSource || 'Sample Data',
    jrxml: initialData?.jrxml || '',
  });
  const [xmlEditing, setXmlEditing] = useState(false);

  const addColumn = () => {
    setFormData({
      ...formData,
      columns: [...formData.columns, { name: `Column ${formData.columns.length + 1}`, type: 'text' }],
    });
  };

  const removeColumn = (index) => {
    setFormData({
      ...formData,
      columns: formData.columns.filter((_, i) => i !== index),
    });
  };

  const updateColumn = (index, field, value) => {
    const newColumns = [...formData.columns];
    newColumns[index][field] = value;
    setFormData({ ...formData, columns: newColumns });
  };

  const generateJRXML = () => {
    const columnWidth = Math.floor(520 / formData.columns.length);
    const columnElements = formData.columns
      .map(
        (col, idx) =>
          `<tableHeader>
        <reportElement x="${idx * columnWidth}" y="0" width="${columnWidth}" height="30" uuid="col-header-${idx}"/>
        <text><![CDATA[${col.name}]]></text>
      </tableHeader>`
      )
      .join('\n');

    const jrxml = `<?xml version="1.0" encoding="UTF-8"?>
<jasperReport xmlns="http://jasperreports.sourceforge.net/jasperreports" 
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" 
  xsi:schemaLocation="http://jasperreports.sourceforge.net/jasperreports 
  http://jasperreports.sourceforge.net/xsd/jasperreport.xsd" 
  name="${formData.name}" pageWidth="595" pageHeight="842" columnWidth="555" 
  leftMargin="20" rightMargin="20" topMargin="20" bottomMargin="20">
  
  <property name="com.jaspersoft.studio.data.defaultdataadapter" value="New Data Adapter"/>
  
  <title>
    <band height="100">
      <staticText>
        <reportElement x="0" y="10" width="555" height="40" uuid="title-element"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font size="28" isBold="true"/>
        </textElement>
        <text><![CDATA[${formData.title || formData.name}]]></text>
      </staticText>
      ${formData.subtitle ? `<staticText>
        <reportElement x="0" y="50" width="555" height="30" uuid="subtitle-element"/>
        <textElement textAlignment="Center" verticalAlignment="Middle">
          <font size="14" isItalic="true"/>
        </textElement>
        <text><![CDATA[${formData.subtitle}]]></text>
      </staticText>` : ''}
    </band>
  </title>
  
  <pageHeader>
    <band height="40">
      <staticText>
        <reportElement x="0" y="0" width="555" height="30" uuid="data-source-label"/>
        <textElement>
          <font size="10" isItalic="true"/>
        </textElement>
        <text><![CDATA[Data Source: ${formData.dataSource}]]></text>
      </staticText>
    </band>
  </pageHeader>
  
  <detail>
    <band height="60">
      <staticText>
        <reportElement x="0" y="10" width="555" height="40" uuid="detail-element"/>
        <textElement textAlignment="Left" verticalAlignment="Middle">
          <font size="11"/>
        </textElement>
        <text><![CDATA[Sample data rows will appear here...]]></text>
      </staticText>
    </band>
  </detail>
  
  <pageFooter>
    <band height="30">
      <pageNumber/>
    </band>
  </pageFooter>
</jasperReport>`;

    setFormData({ ...formData, jrxml });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalJrxml = xmlEditing ? formData.jrxml : generateJRXML();
    onSave({
      name: formData.name,
      description: formData.description,
      jrxml: finalJrxml,
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Tab Selector */}
      <div className="flex border-b border-gray-300 bg-gray-50">
        <button
          onClick={() => setActiveTab('visual')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'visual'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          🎨 Visual Designer
        </button>
        <button
          onClick={() => setActiveTab('xml')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'xml'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Code XML Editor
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'visual' ? (
          <div className="grid grid-cols-2 gap-4 p-6">
            {/* Designer Panel */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Design Your Report</h3>

              <div>
                <label className="block text-sm font-medium text-gray-700">Report Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Report Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Displayed at top of report"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Subtitle</label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Optional subtitle"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Data Source</label>
                <input
                  type="text"
                  value={formData.dataSource}
                  onChange={(e) => setFormData({ ...formData, dataSource: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Sales Database"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">Report Columns</label>
                  <button
                    type="button"
                    onClick={addColumn}
                    className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                  >
                    + Add Column
                  </button>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {formData.columns.map((col, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={col.name}
                        onChange={(e) => updateColumn(idx, 'name', e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                        placeholder="Column name"
                      />
                      <select
                        value={col.type}
                        onChange={(e) => updateColumn(idx, 'type', e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded text-sm"
                      >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="date">Date</option>
                        <option value="currency">Currency</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeColumn(idx)}
                        className="text-red-500 hover:text-red-700 px-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Preview Panel */}
            <div className="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
              <h3 className="text-lg font-bold mb-4">📄 Report Preview</h3>

              <div className="bg-white p-6 border border-gray-300 rounded shadow-sm">
                {/* Title Section */}
                <div className="text-center mb-6 pb-6 border-b">
                  <h1 className="text-2xl font-bold">{formData.title || formData.name}</h1>
                  {formData.subtitle && (
                    <p className="text-sm italic text-gray-600 mt-1">{formData.subtitle}</p>
                  )}
                </div>

                {/* Data Source Info */}
                <div className="text-xs text-gray-500 mb-4 pb-2 border-b">
                  <strong>Data Source:</strong> {formData.dataSource}
                </div>

                {/* Column Headers */}
                <table className="w-full text-sm mb-4">
                  <thead>
                    <tr className="border-b-2 border-gray-400">
                      {formData.columns.map((col, idx) => (
                        <th
                          key={idx}
                          className="text-left px-2 py-2 font-semibold text-gray-700"
                        >
                          {col.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 1, 2].map((rowIdx) => (
                      <tr key={rowIdx} className="border-b border-gray-200">
                        {formData.columns.map((col, colIdx) => (
                          <td
                            key={colIdx}
                            className="px-2 py-2 text-gray-600"
                          >
                            {col.type === 'date'
                              ? '2026-01-15'
                              : col.type === 'number' || col.type === 'currency'
                              ? col.type === 'currency'
                                ? '$1,234.56'
                                : '12345'
                              : 'Sample Data'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="text-xs text-gray-500 text-center mt-4 pt-4 border-t">
                  Page 1 of 1
                </div>
              </div>

              <button
                type="button"
                onClick={generateJRXML}
                className="w-full mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                ✓ Generate JRXML
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="mb-4 p-4 bg-amber-50 border-l-4 border-amber-500 rounded">
              <p className="text-sm text-amber-800">
                <strong>⚙️ Advanced:</strong> Edit raw JRXML for custom report designs. Use the Visual Designer for simpler edits.
              </p>
            </div>

            <textarea
              value={formData.jrxml}
              onChange={(e) => {
                setFormData({ ...formData, jrxml: e.target.value });
                setXmlEditing(true);
              }}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              rows="20"
              placeholder="Paste or edit JRXML here..."
            />
          </div>
        )}
      </div>

      {/* Footer with Save Button */}
      <div className="border-t border-gray-300 bg-gray-50 p-4 flex justify-end gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="text-gray-700 border border-gray-300 px-4 py-2 rounded hover:bg-gray-100"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : '💾 Save Report'}
        </button>
      </div>
    </div>
  );
}
