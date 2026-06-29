# Advanced Report Designer - Complete Guide

## Overview
The Jasper Studio Web now includes a **professional drag-and-drop report designer** with advanced features for creating complex reports without manual JRXML coding.

---

## 🎯 Core Capabilities

### 1. **View & Edit Saved Reports**
- Click the **"Edit"** button on any saved report to open it in the designer
- All previously designed elements are automatically loaded
- You can modify the existing design and save changes
- The designer preserves all element positions, sizes, and properties

### 2. **Add Multiple Report Elements**

#### **Text Elements** (📝)
- Static text for labels, headers, footers
- Editable font size (8-72pt)
- Bold/Italic formatting
- Binding expressions for dynamic content

#### **Field Elements** (📊)
- Drag-and-drop fields from the "Available Fields" palette
- Automatic data binding with $F{fieldId} expressions
- Supports different data types: Number, Currency, Date, Text
- Customizable binding expressions for complex calculations

#### **Table Elements** (📋)
- Add tables with configurable rows and columns
- Editable header background colors
- Professional border styling
- Perfect for showing tabular data

#### **Chart Elements** (📈) - NEW!
- Bar, Pie, Line, Area, Scatter chart types
- Chart-specific properties:
  - Chart Title
  - Chart Type selection
  - X-Axis label
  - Y-Axis label
- Dataset binding for data source selection
- Used for visualizing metrics and trends

#### **SubReport Elements** (📄) - NEW!
- Embed nested reports within main reports
- Properties:
  - SubReport Name
  - Link Field for connecting data
- Perfect for master-detail relationships
- Each SubReport can have its own dataset

---

## 📊 Dataset Binding

### What is Dataset Binding?
Dataset binding connects report elements to specific data sources. This allows your report to pull data from different database queries or APIs.

### How to Bind Datasets

1. **Select an element** on the canvas (Text, Field, Table, Chart, or SubReport)
2. **Look at the "Dataset" dropdown** in the Properties panel (right side)
3. **Choose from available datasets:**
   - Default DataSource
   - Sales Data
   - Customers Data
   - (Custom datasources can be added in Data Sources section)

### Example Workflow
- Add a Chart element
- Select it and go to Properties
- Choose "Sales Data" from Dataset dropdown
- The chart will now display data from Sales Data source

---

## 🎨 Component Alignment & Positioning

### Manual Positioning
- Select any element
- Use X Position and Y Position fields to set exact coordinates
- Use Width and Height to resize

### Alignment Tools (appear when element is selected)
Located in the toolbar when an element is selected:

- **◀** - Align Left (aligns to leftmost element)
- **↔** - Align Center (centers horizontally)
- **▶** - Align Right (aligns to rightmost)
- **△** - Align Top (aligns to topmost)
- **↕** - Align Middle (centers vertically)
- **▽** - Align Bottom (aligns to bottommost)
- **≡** - Distribute Horizontally (equal spacing)
- **≣** - Distribute Vertically (equal spacing)

### Example Use Case
1. Add 3 field elements
2. Click the first one
3. Hold Ctrl and click the other two (multi-select)
4. Click the "Distribute Horizontally" button (≡)
5. Elements are now evenly spaced across the page

---

## 📑 Layers Panel - Element Management

### What is the Layers Panel?
Located on the right side below Properties, shows all elements in your report.

### Features
- **Elements Count**: Shows total number of elements (e.g., "Elements (4)")
- **Element List**: Each element shows:
  - Type icon (📝 Text, 📊 Field, 📋 Table, 📈 Chart, 📄 SubReport)
  - Element ID
  - Delete button (✕) - right click to remove
- **Quick Selection**: Click any element to select it and view its properties
- **Visual Feedback**: Selected elements are highlighted in blue
- **Reordering**: Elements appear in creation order (front to back)

### Example
```
📑 Elements (5)
├─ 📝 title
├─ 📈 chart_1782472155243
├─ 📄 subreport_1782472163
├─ 📊 salesAmount_...
└─ 📋 table_...
```

---

## 📐 How to Place Components at Desired Locations

### Method 1: Drag on Canvas
1. Click the toolbar button for element type (📝 Text, 📋 Table, 📈 Chart, 📄 SubReport)
2. New element appears at default position
3. Grab and drag it to desired location
4. Resize using Width/Height in Properties

### Method 2: Drag Fields from Palette
1. Find field in "Available Fields" panel (left side)
2. Drag field from the list to canvas
3. A field element is created at drop location
4. Adjust position/size in Properties panel

### Method 3: Precise Positioning
1. Select element on canvas
2. In Properties panel, edit X Position and Y Position
3. Type exact pixel coordinates
4. Press Enter to apply

### Method 4: Alignment Tools
1. Position multiple elements roughly
2. Select all elements you want to align
3. Use alignment buttons in toolbar
4. Elements automatically align/distribute perfectly

### Best Practices
- Start at Y position 60 for page title area
- Main content starts around Y position 100
- Leave 20px margins on left/right (X: 20, Width: 555)
- Use grid snapping for consistent spacing
- Test alignment tools to get professional layout

---

## 💾 Creating & Saving Reports

### Creating a New Report
1. Click "Create Report" button
2. Enter Report Name
3. Enter Report Title
4. Add elements using toolbar buttons
5. Drag fields from palette as needed
6. Configure element properties
7. Click "💾 Save Report"

### Saving Your Work
- All report designs are saved as JRXML
- Elements are stored with:
  - Type (text, field, table, chart, subreport)
  - Position (X, Y)
  - Size (Width, Height)
  - Properties (colors, fonts, bindings, etc.)
  - Dataset assignments
- Can be reopened and edited anytime

### JRXML Generation
When you click Save:
1. Designer creates valid JasperReports XML
2. Includes all element positions and styles
3. Automatically generates field definitions from used fields
4. Creates page headers, detail bands, footers
5. Adds page numbering and date stamps

---

## 🔗 Binding Fields to Elements

### What is Field Binding?
Binding connects a field element to a specific data field, so the report displays actual data instead of placeholders.

### For Field Elements
1. Select a field element on canvas
2. In Properties, see "Binding Expression"
3. Default: `$F{fieldId}` (auto-generated)
4. Can customize for calculations: `$F{salesAmount} * 1.10` (add 10%)

### For SubReport Elements
1. Select SubReport element
2. In Properties, choose "Link Field"
3. Select the field to link with (e.g., "Customer ID")
4. SubReport filters data based on parent report field

### For Chart Elements
1. Select Chart element
2. In Properties, choose Dataset
3. X-Axis and Y-Axis labels define what data to display
4. Chart automatically pulls data from selected dataset

### For Table Elements
1. Tables automatically detect available fields
2. Columns are customizable in Properties
3. Can set header colors and row counts

---

## 🎯 Practical Examples

### Example 1: Sales Summary Report
```
1. Add Title Text: "Monthly Sales Report"
2. Add SubReport: "Sales by Region"
3. Add Chart: Bar Chart showing trends
4. Add Fields: Total Sales, Growth %, Date Range
5. Bind to Sales DataSource
6. Position elements vertically with 20px spacing
7. Use Align Left to line up fields
8. Save as "Sales Summary"
```

### Example 2: Master-Detail Report
```
1. Add Title: "Customer Orders"
2. Add Field: Customer Name
3. Add SubReport: "Orders" (linked to Customer ID)
4. Add Table: Order details with 5 columns
5. Set Dataset to Customers Data for main
6. Set SubReport Dataset to Orders Data
7. Position SubReport below customer info
8. Save as "Customer Orders Report"
```

### Example 3: Analytics Dashboard
```
1. Add Title: "Q4 Analytics"
2. Add Chart (Bar): Sales by Region
3. Add Chart (Pie): Market Share
4. Add Chart (Line): Trend Over Time
5. Add Table: Top 10 Products
6. Use Distribute Horizontally to space charts
7. Save as "Q4 Analytics Dashboard"
```

---

## 🚀 Advanced Features

### Custom Binding Expressions
Instead of simple `$F{fieldId}`, use complex expressions:
- `$F{price} * $F{quantity}` - Calculate total
- `$F{amount} > 1000 ? "Large" : "Small"` - Conditional
- `new java.util.Date()` - Current date
- `$V{PAGE_NUMBER}` - Page numbering

### Multiple DataSources
1. Create multiple datasources in Data Sources section
2. Each report element can be bound to different datasource
3. Allows combining data from multiple sources in one report

### Page Layout Control
- A4 Page: 595x842 pixels
- Left/Right Margin: 20px
- Usable area: X 20-555, Y 20-822
- Design elements outside margins won't print

---

## 🐛 Troubleshooting

### Elements Not Showing
- Check if X, Y positions are within page bounds
- Verify element width/height is > 0
- Select element in Layers panel to highlight

### Fields Not Displaying Data
- Check Dataset assignment in Properties
- Verify field binding expression matches field ID
- Ensure datasource exists and has data

### Chart Not Showing
- Confirm dataset has data
- Check if chart area is large enough (min 200x150)
- Verify axis labels are descriptive

### SubReport Not Linking
- Check "Link Field" is set to valid field
- Verify child report exists
- Ensure parent report has data in link field

---

## 📋 Element Properties Reference

### Common to All Elements
- Type (read-only)
- Dataset selection
- X Position
- Y Position
- Width
- Height

### Text Element
- Content (editable text)
- Font Size
- Bold checkbox

### Field Element
- Field name
- Data Type
- Binding Expression

### Table Element
- Rows count
- Columns count
- Header Background color

### Chart Element
- Chart Title
- Chart Type (Bar/Pie/Line/Area/Scatter)
- X-Axis Label
- Y-Axis Label

### SubReport Element
- SubReport Name
- Link Field

---

## 💡 Tips & Best Practices

1. **Use Layers Panel** - Quickly select elements without clicking canvas
2. **Alignment Tools** - Professional layouts require proper alignment
3. **Test on Preview** - Always preview before using in production
4. **Consistent Spacing** - Use alignment tools for uniform gaps
5. **Color Coding** - Use different element colors for visual clarity
6. **Dataset Planning** - Plan datasources before designing
7. **Reusable SubReports** - Create generic SubReports for reuse
8. **Clear Labels** - Make chart/table labels descriptive
9. **Mobile Testing** - Test reports on different screen sizes
10. **Version Control** - Save multiple versions of important reports

---

## 📚 Next Steps

1. **Create Your First Report** - Try the Sales Summary example
2. **Explore DataSources** - Create custom datasources in Data Sources section
3. **Test Schedules** - Set up report scheduling for automation
4. **Share Reports** - Export and share JRXML with team
5. **Advanced Styling** - Customize fonts, colors, and borders
6. **Integration** - Connect to live databases for real data

---

## 🎓 Learning Path

**Beginner:**
- Create simple text report
- Add fields to report
- Position elements manually

**Intermediate:**
- Use alignment tools
- Add tables and charts
- Bind different datasets

**Advanced:**
- Create master-detail reports with SubReports
- Use custom binding expressions
- Design complex multi-page reports
- Integrate with databases

---

## Support & Resources

- **API Documentation**: `/api-docs` (Swagger)
- **Data Sources Guide**: See Data Sources section
- **Scheduling Guide**: See Schedules section
- **JRXML Reference**: [JasperReports Official Docs](https://community.jaspersoft.com/)

---

**Version**: 1.0  
**Last Updated**: June 26, 2026  
**Jasper Studio Web - Professional Report Designer**
