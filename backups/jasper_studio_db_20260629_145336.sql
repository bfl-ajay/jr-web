-- MySQL dump 10.13  Distrib 9.6.0, for macos26.4 (arm64)
--
-- Host: localhost    Database: jasper_studio_db
-- ------------------------------------------------------
-- Server version	9.6.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'a7a78f6c-6bb5-11f1-a398-acf2bacdd4be:1-324';

--
-- Table structure for table `Customers`
--

DROP TABLE IF EXISTS `Customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Customers` (
  `CustomerID` int NOT NULL AUTO_INCREMENT,
  `CustomerName` varchar(255) NOT NULL,
  `Email` varchar(255) DEFAULT NULL,
  `Phone` varchar(20) DEFAULT NULL,
  `City` varchar(100) DEFAULT NULL,
  `Country` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`CustomerID`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Customers`
--

LOCK TABLES `Customers` WRITE;
/*!40000 ALTER TABLE `Customers` DISABLE KEYS */;
INSERT INTO `Customers` VALUES (1,'John Doe','john@example.com','555-0001','New York','USA'),(2,'Jane Smith','jane@example.com','555-0002','Los Angeles','USA'),(3,'Bob Wilson','bob@example.com','555-0003','Chicago','USA'),(4,'Alice Brown','alice@example.com','555-0004','Houston','USA'),(5,'Charlie Davis','charlie@example.com','555-0005','Phoenix','USA');
/*!40000 ALTER TABLE `Customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `datasources`
--

DROP TABLE IF EXISTS `datasources`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `datasources` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `type` varchar(50) NOT NULL,
  `host` varchar(255) DEFAULT NULL,
  `port` int DEFAULT NULL,
  `database` varchar(255) DEFAULT NULL,
  `username` varchar(255) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `query` text,
  `components` json DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `datasources_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `datasources`
--

LOCK TABLES `datasources` WRITE;
/*!40000 ALTER TABLE `datasources` DISABLE KEYS */;
INSERT INTO `datasources` VALUES (1,1,'Dummy-1','mysql','localhost',NULL,'japer_studio_db','root','Ajay452',NULL,'[\"Customers\", \"Orders\", \"Products\", \"Active Customers View\", \"GetOrderDetails\"]','2026-06-26 11:53:15','2026-06-29 06:32:46'),(3,2,'CRM Database','mysql','localhost',3306,'crm_db','root','Ajay452',NULL,'[\"Customers\", \"Orders\", \"Products\", \"Active Customers View\", \"GetOrderDetails\"]','2026-06-29 05:50:18','2026-06-29 05:50:18'),(4,4,'TestDataSource','mysql','localhost',3306,'jasper_studio_db','root','Ajay452',NULL,'[\"Customers\", \"Orders\", \"Products\"]','2026-06-29 06:20:58','2026-06-29 06:20:58');
/*!40000 ALTER TABLE `datasources` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `execution_history`
--

DROP TABLE IF EXISTS `execution_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `execution_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `scheduleId` int NOT NULL,
  `status` varchar(50) NOT NULL,
  `message` text,
  `executedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `scheduleId` (`scheduleId`),
  CONSTRAINT `execution_history_ibfk_1` FOREIGN KEY (`scheduleId`) REFERENCES `schedules` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `execution_history`
--

LOCK TABLES `execution_history` WRITE;
/*!40000 ALTER TABLE `execution_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `execution_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Orders`
--

DROP TABLE IF EXISTS `Orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Orders` (
  `OrderID` int NOT NULL AUTO_INCREMENT,
  `CustomerID` int DEFAULT NULL,
  `OrderDate` date DEFAULT NULL,
  `TotalAmount` decimal(10,2) DEFAULT NULL,
  `Status` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`OrderID`),
  KEY `CustomerID` (`CustomerID`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`CustomerID`) REFERENCES `Customers` (`CustomerID`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Orders`
--

LOCK TABLES `Orders` WRITE;
/*!40000 ALTER TABLE `Orders` DISABLE KEYS */;
INSERT INTO `Orders` VALUES (1,1,'2026-01-15',150.50,'Completed'),(2,1,'2026-02-20',200.00,'Pending'),(3,2,'2026-01-10',75.25,'Completed'),(4,3,'2026-02-15',300.00,'Shipped'),(5,2,'2026-03-01',125.75,'Completed');
/*!40000 ALTER TABLE `Orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Products`
--

DROP TABLE IF EXISTS `Products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Products` (
  `ProductID` int NOT NULL AUTO_INCREMENT,
  `ProductName` varchar(255) DEFAULT NULL,
  `Category` varchar(100) DEFAULT NULL,
  `Price` decimal(10,2) DEFAULT NULL,
  `StockQuantity` int DEFAULT NULL,
  PRIMARY KEY (`ProductID`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Products`
--

LOCK TABLES `Products` WRITE;
/*!40000 ALTER TABLE `Products` DISABLE KEYS */;
INSERT INTO `Products` VALUES (1,'Laptop','Electronics',999.99,10),(2,'Mouse','Electronics',25.50,100),(3,'Keyboard','Electronics',75.00,50),(4,'Monitor','Electronics',299.99,15),(5,'Desk Chair','Furniture',199.99,20);
/*!40000 ALTER TABLE `Products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text,
  `jrxml` longtext NOT NULL,
  `designElements` json DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
INSERT INTO `reports` VALUES (1,2,'Sales Report','','<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<jasperReport xmlns=\"http://jasperreports.sourceforge.net/jasperreports\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd\" name=\"Sales Report\" pageWidth=\"595\" pageHeight=\"842\" columnWidth=\"555\" leftMargin=\"20\" rightMargin=\"20\" topMargin=\"20\" bottomMargin=\"20\">\n  <property name=\"com.jaspersoft.studio.data.defaultdataadapter\" value=\"New Data Adapter\"/>\n  <style name=\"Table_TH\" mode=\"Opaque\" backcolor=\"#F0F8FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_CH\" mode=\"Opaque\" backcolor=\"#BFE1FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_TD\" mode=\"Opaque\" backcolor=\"#FFFFFF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <title>\n    <band height=\"80\">\n      <staticText>\n        <reportElement x=\"0\" y=\"10\" width=\"555\" height=\"40\" uuid=\"title-uuid\"/>\n        <textElement textAlignment=\"Center\">\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Sales Report]]></text>\n      </staticText>\n    </band>\n  </title>\n  <detail>\n    <band height=\"60\">\n      <staticText>\n        <reportElement x=\"0\" y=\"0\" width=\"555\" height=\"20\" uuid=\"summary-uuid\"/>\n        <text><![CDATA[Report: 1 element(s) designed | Text: 1, Fields: 0, Tables: 0, Charts: 0, SubReports: 0]]></text>\n      </staticText>\n      <staticText>\n        <reportElement x=\"20\" y=\"20\" width=\"300\" height=\"40\" uuid=\"text-title\"/>\n        <textElement>\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Report Title]]></text>\n      </staticText>\n    </band>\n  </detail>\n  <pageFooter>\n    <band height=\"30\">\n      <textField>\n        <reportElement x=\"0\" y=\"10\" width=\"300\" height=\"20\" uuid=\"page-footer\"/>\n        <textFieldExpression><![CDATA[\"Page \" + $V{PAGE_NUMBER} + \" of \" + $V{PAGE_COUNT}]]></textFieldExpression>\n      </textField>\n      <textField pattern=\"MMMMM dd, yyyy\">\n        <reportElement x=\"455\" y=\"10\" width=\"100\" height=\"20\" uuid=\"date-footer\"/>\n        <textFieldExpression><![CDATA[new java.util.Date()]]></textFieldExpression>\n      </textField>\n    </band>\n  </pageFooter>\n</jasperReport>','[{\"x\": 20, \"y\": 20, \"id\": \"title\", \"bold\": true, \"type\": \"text\", \"width\": 300, \"height\": 40, \"content\": \"Report Title\", \"fontSize\": 24, \"dataSource\": null}]','2026-06-26 11:50:09','2026-06-26 11:50:09'),(2,2,'Customer Report','','<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<jasperReport xmlns=\"http://jasperreports.sourceforge.net/jasperreports\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd\" name=\"Customer Report\" pageWidth=\"595\" pageHeight=\"842\" columnWidth=\"555\" leftMargin=\"20\" rightMargin=\"20\" topMargin=\"20\" bottomMargin=\"20\">\n  <property name=\"com.jaspersoft.studio.data.defaultdataadapter\" value=\"New Data Adapter\"/>\n  <style name=\"Table_TH\" mode=\"Opaque\" backcolor=\"#F0F8FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_CH\" mode=\"Opaque\" backcolor=\"#BFE1FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_TD\" mode=\"Opaque\" backcolor=\"#FFFFFF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <title>\n    <band height=\"80\">\n      <staticText>\n        <reportElement x=\"0\" y=\"10\" width=\"555\" height=\"40\" uuid=\"title-uuid\"/>\n        <textElement textAlignment=\"Center\">\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Customer Report]]></text>\n      </staticText>\n    </band>\n  </title>\n  <detail>\n    <band height=\"300\">\n      <staticText>\n        <reportElement x=\"0\" y=\"0\" width=\"555\" height=\"20\" uuid=\"summary-uuid\"/>\n        <text><![CDATA[Report: 2 element(s) designed | Text: 1, Fields: 0, Tables: 1, Charts: 0, SubReports: 0]]></text>\n      </staticText>\n      <staticText>\n        <reportElement x=\"20\" y=\"20\" width=\"300\" height=\"40\" uuid=\"text-title\"/>\n        <textElement>\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Report Title]]></text>\n      </staticText>\n    </band>\n  </detail>\n  <pageFooter>\n    <band height=\"30\">\n      <textField>\n        <reportElement x=\"0\" y=\"10\" width=\"300\" height=\"20\" uuid=\"page-footer\"/>\n        <textFieldExpression><![CDATA[\"Page \" + $V{PAGE_NUMBER} + \" of \" + $V{PAGE_COUNT}]]></textFieldExpression>\n      </textField>\n      <textField pattern=\"MMMMM dd, yyyy\">\n        <reportElement x=\"455\" y=\"10\" width=\"100\" height=\"20\" uuid=\"date-footer\"/>\n        <textFieldExpression><![CDATA[new java.util.Date()]]></textFieldExpression>\n      </textField>\n    </band>\n  </pageFooter>\n</jasperReport>','[{\"x\": 20, \"y\": 20, \"id\": \"title\", \"bold\": true, \"type\": \"text\", \"width\": 300, \"height\": 40, \"content\": \"Report Title\", \"fontSize\": 24, \"dataSource\": null}, {\"x\": 20, \"y\": 150, \"id\": \"table_1782712531242\", \"rows\": 3, \"type\": \"table\", \"width\": 400, \"height\": 150, \"columns\": [\"Column 1\", \"Column 2\", \"Column 3\"], \"dataSource\": \"3\", \"borderColor\": \"#333\", \"headerBgColor\": \"#007bff\", \"linkedComponent\": \"Customers\"}]','2026-06-29 05:56:25','2026-06-29 05:56:25'),(3,4,'TestReport','','<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<jasperReport xmlns=\"http://jasperreports.sourceforge.net/jasperreports\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd\" name=\"TestReport\" pageWidth=\"595\" pageHeight=\"842\" columnWidth=\"555\" leftMargin=\"20\" rightMargin=\"20\" topMargin=\"20\" bottomMargin=\"20\">\n  <property name=\"com.jaspersoft.studio.data.defaultdataadapter\" value=\"New Data Adapter\"/>\n  <title>\n    <band height=\"79\">\n      <staticText>\n        <reportElement x=\"0\" y=\"0\" width=\"555\" height=\"79\" uuid=\"12345678-1234-1234-1234-123456789012\"/>\n        <textElement textAlignment=\"Center\" verticalAlignment=\"Middle\">\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Test Report]]></text>\n      </staticText>\n    </band>\n  </title>\n  <pageHeader>\n    <band height=\"35\"/>\n  </pageHeader>\n  <detail>\n    <band height=\"100\">\n      <staticText>\n        <reportElement x=\"0\" y=\"20\" width=\"555\" height=\"60\" uuid=\"87654321-4321-4321-4321-210987654321\"/>\n        <textElement textAlignment=\"Center\" verticalAlignment=\"Middle\">\n          <font size=\"14\"/>\n        </textElement>\n        <text><![CDATA[Report content goes here]]></text>\n      </staticText>\n    </band>\n  </detail>\n  <pageFooter>\n    <band height=\"54\"/>\n  </pageFooter>\n</jasperReport>','[{\"x\": 50, \"y\": 100, \"id\": \"table1\", \"type\": \"TABLE\", \"width\": 400, \"height\": 200, \"columns\": [\"ID\", \"Name\", \"Email\"], \"headerBgColor\": \"#007bff\", \"linkedComponent\": \"Customers\"}]','2026-06-29 06:23:44','2026-06-29 06:23:44'),(4,4,'TestReport','','<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<jasperReport xmlns=\"http://jasperreports.sourceforge.net/jasperreports\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd\" name=\"TestReport\" pageWidth=\"595\" pageHeight=\"842\" columnWidth=\"555\" leftMargin=\"20\" rightMargin=\"20\" topMargin=\"20\" bottomMargin=\"20\">\n  <property name=\"com.jaspersoft.studio.data.defaultdataadapter\" value=\"New Data Adapter\"/>\n  <title>\n    <band height=\"79\">\n      <staticText>\n        <reportElement x=\"0\" y=\"0\" width=\"555\" height=\"79\" uuid=\"12345678-1234-1234-1234-123456789012\"/>\n        <textElement textAlignment=\"Center\" verticalAlignment=\"Middle\">\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Test Report]]></text>\n      </staticText>\n    </band>\n  </title>\n  <pageHeader>\n    <band height=\"35\"/>\n  </pageHeader>\n  <detail>\n    <band height=\"100\">\n      <staticText>\n        <reportElement x=\"0\" y=\"20\" width=\"555\" height=\"60\" uuid=\"87654321-4321-4321-4321-210987654321\"/>\n        <textElement textAlignment=\"Center\" verticalAlignment=\"Middle\">\n          <font size=\"14\"/>\n        </textElement>\n        <text><![CDATA[Report content goes here]]></text>\n      </staticText>\n    </band>\n  </detail>\n  <pageFooter>\n    <band height=\"54\"/>\n  </pageFooter>\n</jasperReport>','[{\"x\": 50, \"y\": 100, \"id\": \"table1\", \"type\": \"TABLE\", \"width\": 400, \"height\": 200, \"columns\": [\"ID\", \"Name\", \"Email\"], \"linkedComponent\": \"Customers\"}]','2026-06-29 06:23:58','2026-06-29 06:23:58'),(5,4,'TestReport','','<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<jasperReport xmlns=\"http://jasperreports.sourceforge.net/jasperreports\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd\" name=\"TestReport\" pageWidth=\"595\" pageHeight=\"842\" columnWidth=\"555\" leftMargin=\"20\" rightMargin=\"20\" topMargin=\"20\" bottomMargin=\"20\">\n  <property name=\"com.jaspersoft.studio.data.defaultdataadapter\" value=\"New Data Adapter\"/>\n  <title>\n    <band height=\"79\">\n      <staticText>\n        <reportElement x=\"0\" y=\"0\" width=\"555\" height=\"79\" uuid=\"12345678-1234-1234-1234-123456789012\"/>\n        <textElement textAlignment=\"Center\" verticalAlignment=\"Middle\">\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Test Report]]></text>\n      </staticText>\n    </band>\n  </title>\n  <pageHeader>\n    <band height=\"35\"/>\n  </pageHeader>\n  <detail>\n    <band height=\"100\">\n      <staticText>\n        <reportElement x=\"0\" y=\"20\" width=\"555\" height=\"60\" uuid=\"87654321-4321-4321-4321-210987654321\"/>\n        <textElement textAlignment=\"Center\" verticalAlignment=\"Middle\">\n          <font size=\"14\"/>\n        </textElement>\n        <text><![CDATA[Report content goes here]]></text>\n      </staticText>\n    </band>\n  </detail>\n  <pageFooter>\n    <band height=\"54\"/>\n  </pageFooter>\n</jasperReport>','[]','2026-06-29 06:24:09','2026-06-29 06:24:09'),(6,1,'Dummy-RPT','','<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<jasperReport xmlns=\"http://jasperreports.sourceforge.net/jasperreports\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd\" name=\"Dummy-RPT\" pageWidth=\"595\" pageHeight=\"842\" columnWidth=\"555\" leftMargin=\"20\" rightMargin=\"20\" topMargin=\"20\" bottomMargin=\"20\">\n  <property name=\"com.jaspersoft.studio.data.defaultdataadapter\" value=\"New Data Adapter\"/>\n  <style name=\"Table_TH\" mode=\"Opaque\" backcolor=\"#F0F8FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_CH\" mode=\"Opaque\" backcolor=\"#BFE1FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_TD\" mode=\"Opaque\" backcolor=\"#FFFFFF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <title>\n    <band height=\"80\">\n      <staticText>\n        <reportElement x=\"0\" y=\"10\" width=\"555\" height=\"40\" uuid=\"title-uuid\"/>\n        <textElement textAlignment=\"Center\">\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Dummy-RPT]]></text>\n      </staticText>\n    </band>\n  </title>\n  <detail>\n    <band height=\"352.25\">\n      <staticText>\n        <reportElement x=\"0\" y=\"0\" width=\"555\" height=\"20\" uuid=\"summary-uuid\"/>\n        <text><![CDATA[Report: 3 element(s) designed | Text: 1, Fields: 0, Tables: 1, Charts: 0, SubReports: 0]]></text>\n      </staticText>\n      <staticText>\n        <reportElement x=\"20\" y=\"20\" width=\"300\" height=\"40\" uuid=\"text-title\"/>\n        <textElement>\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Report Title]]></text>\n      </staticText>\n    </band>\n  </detail>\n  <pageFooter>\n    <band height=\"30\">\n      <textField>\n        <reportElement x=\"0\" y=\"10\" width=\"300\" height=\"20\" uuid=\"page-footer\"/>\n        <textFieldExpression><![CDATA[\"Page \" + $V{PAGE_NUMBER} + \" of \" + $V{PAGE_COUNT}]]></textFieldExpression>\n      </textField>\n      <textField pattern=\"MMMMM dd, yyyy\">\n        <reportElement x=\"455\" y=\"10\" width=\"100\" height=\"20\" uuid=\"date-footer\"/>\n        <textFieldExpression><![CDATA[new java.util.Date()]]></textFieldExpression>\n      </textField>\n    </band>\n  </pageFooter>\n</jasperReport>','[{\"x\": 20, \"y\": 20, \"id\": \"title\", \"bold\": true, \"type\": \"text\", \"width\": 300, \"height\": 40, \"content\": \"Report Title\", \"fontSize\": 24, \"dataSource\": null}, {\"x\": 101.5, \"y\": 202.25, \"id\": \"1_component_3_1782715029978\", \"rows\": 3, \"type\": \"table\", \"width\": 400, \"height\": 150, \"columns\": [\"Column 1\", \"Column 2\", \"Column 3\"], \"dataSource\": \"1\", \"borderColor\": \"#333\", \"headerBgColor\": \"#007bff\", \"linkedComponent\": \"Active Customers View\", \"linkedComponentId\": \"1_component_3\"}, {\"x\": 55, \"y\": 158, \"id\": \"text_1782716960056\", \"bold\": false, \"type\": \"TEXT\", \"width\": 200, \"height\": 30, \"content\": \"Enter text here\", \"fontSize\": 12, \"dataSource\": \"1\"}]','2026-06-29 06:37:33','2026-06-29 07:19:49'),(7,4,'AllElementsTest','','<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<jasperReport xmlns=\"http://jasperreports.sourceforge.net/jasperreports\" xmlns:xsi=\"http://www.w3.org/2001/XMLSchema-instance\" xsi:schemaLocation=\"http://jasperreports.sourceforge.net/jasperreports http://jasperreports.sourceforge.net/xsd/jasperreport.xsd\" name=\"AllElementsTest\" pageWidth=\"595\" pageHeight=\"842\" columnWidth=\"555\" leftMargin=\"20\" rightMargin=\"20\" topMargin=\"20\" bottomMargin=\"20\">\n  <property name=\"com.jaspersoft.studio.data.defaultdataadapter\" value=\"New Data Adapter\"/>\n  <style name=\"Table_TH\" mode=\"Opaque\" backcolor=\"#F0F8FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_CH\" mode=\"Opaque\" backcolor=\"#BFE1FF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <style name=\"Table_TD\" mode=\"Opaque\" backcolor=\"#FFFFFF\">\n    <box>\n      <pen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <topPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <leftPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <bottomPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n      <rightPen lineWidth=\"0.5\" lineColor=\"#000000\"/>\n    </box>\n  </style>\n  <title>\n    <band height=\"80\">\n      <staticText>\n        <reportElement x=\"0\" y=\"10\" width=\"555\" height=\"40\" uuid=\"title-uuid\"/>\n        <textElement textAlignment=\"Center\">\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[AllElementsTest]]></text>\n      </staticText>\n    </band>\n  </title>\n  <detail>\n    <band height=\"700\">\n      <staticText>\n        <reportElement x=\"0\" y=\"0\" width=\"555\" height=\"20\" uuid=\"summary-uuid\"/>\n        <text><![CDATA[Report: 9 element(s) designed | Text: 2, Fields: 0, Tables: 1, Charts: 1, SubReports: 1]]></text>\n      </staticText>\n      <staticText>\n        <reportElement x=\"20\" y=\"20\" width=\"300\" height=\"40\" uuid=\"text-title\"/>\n        <textElement>\n          <font size=\"24\" isBold=\"true\"/>\n        </textElement>\n        <text><![CDATA[Report Title]]></text>\n      </staticText>\n      <staticText>\n        <reportElement x=\"20\" y=\"150\" width=\"200\" height=\"30\" uuid=\"text-text_1782715909882\"/>\n        <textElement>\n          <font size=\"12\" isBold=\"false\"/>\n        </textElement>\n        <text><![CDATA[Enter text here]]></text>\n      </staticText>\n    </band>\n  </detail>\n  <pageFooter>\n    <band height=\"30\">\n      <textField>\n        <reportElement x=\"0\" y=\"10\" width=\"300\" height=\"20\" uuid=\"page-footer\"/>\n        <textFieldExpression><![CDATA[\"Page \" + $V{PAGE_NUMBER} + \" of \" + $V{PAGE_COUNT}]]></textFieldExpression>\n      </textField>\n      <textField pattern=\"MMMMM dd, yyyy\">\n        <reportElement x=\"455\" y=\"10\" width=\"100\" height=\"20\" uuid=\"date-footer\"/>\n        <textFieldExpression><![CDATA[new java.util.Date()]]></textFieldExpression>\n      </textField>\n    </band>\n  </pageFooter>\n</jasperReport>','[{\"x\": 20, \"y\": 20, \"id\": \"title\", \"bold\": true, \"type\": \"text\", \"width\": 300, \"height\": 40, \"content\": \"Report Title\", \"fontSize\": 24, \"dataSource\": null}, {\"x\": 20, \"y\": 150, \"id\": \"text_1782715909882\", \"bold\": false, \"type\": \"text\", \"width\": 200, \"height\": 30, \"content\": \"Enter text here\", \"fontSize\": 12, \"dataSource\": null}, {\"x\": 20, \"y\": 200, \"id\": \"table_1782715919366\", \"rows\": 3, \"type\": \"table\", \"width\": 400, \"height\": 150, \"columns\": [\"Column 1\", \"Column 2\", \"Column 3\"], \"dataSource\": null, \"borderColor\": \"#333\", \"headerBgColor\": \"#007bff\"}, {\"x\": 20, \"y\": 250, \"id\": \"chart_1782715925366\", \"type\": \"chart\", \"title\": \"Chart Title\", \"width\": 350, \"xAxis\": \"Category\", \"yAxis\": \"Value\", \"height\": 250, \"chartType\": \"Bar\", \"dataSource\": null}, {\"x\": 20, \"y\": 300, \"id\": \"line_1782715934382\", \"type\": \"line\", \"width\": 100, \"height\": 2, \"lineColor\": \"#333\", \"lineWidth\": 2, \"dataSource\": null}, {\"x\": 20, \"y\": 350, \"id\": \"grouping_box_1782715942498\", \"type\": \"grouping_box\", \"width\": 200, \"height\": 100, \"bgColor\": \"transparent\", \"groupName\": \"Group\", \"dataSource\": null, \"borderColor\": \"#333\", \"borderWidth\": 1}, {\"x\": 20, \"y\": 400, \"id\": \"rectangle_1782715959065\", \"type\": \"rectangle\", \"width\": 150, \"height\": 100, \"bgColor\": \"#f0f0f0\", \"dataSource\": null, \"borderColor\": \"#333\", \"borderWidth\": 1}, {\"x\": 20, \"y\": 450, \"id\": \"image_1782715964532\", \"alt\": \"Image\", \"type\": \"image\", \"width\": 150, \"height\": 100, \"imagePath\": \"\", \"dataSource\": null}, {\"x\": 20, \"y\": 500, \"id\": \"subreport_1782715972749\", \"type\": \"subreport\", \"width\": 350, \"height\": 200, \"dataSource\": null, \"linkedField\": null, \"subReportName\": \"SubReport\"}]','2026-06-29 06:53:54','2026-06-29 06:53:54');
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `schedules`
--

DROP TABLE IF EXISTS `schedules`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `schedules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `userId` int NOT NULL,
  `reportId` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text,
  `cronExpression` varchar(255) NOT NULL,
  `emailNotification` varchar(255) DEFAULT NULL,
  `isActive` tinyint(1) DEFAULT '1',
  `lastRun` datetime DEFAULT NULL,
  `nextRun` datetime DEFAULT NULL,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `reportId` (`reportId`),
  CONSTRAINT `schedules_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `schedules_ibfk_2` FOREIGN KEY (`reportId`) REFERENCES `reports` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `schedules`
--

LOCK TABLES `schedules` WRITE;
/*!40000 ALTER TABLE `schedules` DISABLE KEYS */;
INSERT INTO `schedules` VALUES (1,1,6,'Schedule 1782717792475',NULL,'0 9 * * *','',1,NULL,NULL,'2026-06-29 07:23:12','2026-06-29 07:23:12');
/*!40000 ALTER TABLE `schedules` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) DEFAULT 'user',
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','admin@example.com','$2a$10$sCshIkQWAXT6jgOhLKZmkONswZ.d9Ax.cJh1pVcoGaD8aiau09IQ6','user','2026-06-26 11:44:34','2026-06-26 11:44:34'),(2,'testuser','testuser@example.com','$2a$10$7Hj4wT1C5yxzkXVXG5V3pe/j45RT3zVriMOI7.tjMBfQSIddmF1Qm','user','2026-06-26 11:48:39','2026-06-26 11:48:39'),(4,'testuser2','testuser2@test.com','$2a$10$jnlw9aG.eeXXtjZPR0mAIuW7iczaZSs9MdoZcZtCfkQrnIjLL1GP2','user','2026-06-29 06:17:43','2026-06-29 06:17:43');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-29 14:53:38
