import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, MessageSquare, ClipboardList, Lightbulb } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const tools = [
  {
    "id": 1,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten anzeigen",
    "active": true
  },
  {
    "id": 2,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten suchen",
    "active": true
  },
  {
    "id": 3,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten erstellen",
    "active": true
  },
  {
    "id": 4,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten bearbeiten",
    "active": true
  },
  {
    "id": 5,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten löschen",
    "active": true
  },
  {
    "id": 6,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten archivieren",
    "active": true
  },
  {
    "id": 7,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten wiederherstellen",
    "active": true
  },
  {
    "id": 8,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten filtern",
    "active": true
  },
  {
    "id": 9,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten exportieren",
    "active": false
  },
  {
    "id": 10,
    "group": "Benutzerkonten",
    "label": "Benutzerkonten Einstellungen verwalten",
    "active": false
  },
  {
    "id": 11,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte anzeigen",
    "active": false
  },
  {
    "id": 12,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte suchen",
    "active": false
  },
  {
    "id": 13,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte erstellen",
    "active": false
  },
  {
    "id": 14,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte bearbeiten",
    "active": false
  },
  {
    "id": 15,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte löschen",
    "active": false
  },
  {
    "id": 16,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte archivieren",
    "active": false
  },
  {
    "id": 17,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte wiederherstellen",
    "active": false
  },
  {
    "id": 18,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte filtern",
    "active": false
  },
  {
    "id": 19,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte exportieren",
    "active": false
  },
  {
    "id": 20,
    "group": "Rollen & Rechte",
    "label": "Rollen & Rechte Einstellungen verwalten",
    "active": false
  },
  {
    "id": 21,
    "group": "Beiträge",
    "label": "Beiträge anzeigen",
    "active": true
  },
  {
    "id": 22,
    "group": "Beiträge",
    "label": "Beiträge suchen",
    "active": false
  },
  {
    "id": 23,
    "group": "Beiträge",
    "label": "Beiträge erstellen",
    "active": false
  },
  {
    "id": 24,
    "group": "Beiträge",
    "label": "Beiträge bearbeiten",
    "active": true
  },
  {
    "id": 25,
    "group": "Beiträge",
    "label": "Beiträge löschen",
    "active": true
  },
  {
    "id": 26,
    "group": "Beiträge",
    "label": "Beiträge archivieren",
    "active": false
  },
  {
    "id": 27,
    "group": "Beiträge",
    "label": "Beiträge wiederherstellen",
    "active": false
  },
  {
    "id": 28,
    "group": "Beiträge",
    "label": "Beiträge filtern",
    "active": false
  },
  {
    "id": 29,
    "group": "Beiträge",
    "label": "Beiträge exportieren",
    "active": false
  },
  {
    "id": 30,
    "group": "Beiträge",
    "label": "Beiträge Einstellungen verwalten",
    "active": false
  },
  {
    "id": 31,
    "group": "Termine",
    "label": "Termine anzeigen",
    "active": true
  },
  {
    "id": 32,
    "group": "Termine",
    "label": "Termine suchen",
    "active": true
  },
  {
    "id": 33,
    "group": "Termine",
    "label": "Termine erstellen",
    "active": true
  },
  {
    "id": 34,
    "group": "Termine",
    "label": "Termine bearbeiten",
    "active": false
  },
  {
    "id": 35,
    "group": "Termine",
    "label": "Termine löschen",
    "active": false
  },
  {
    "id": 36,
    "group": "Termine",
    "label": "Termine archivieren",
    "active": false
  },
  {
    "id": 37,
    "group": "Termine",
    "label": "Termine wiederherstellen",
    "active": false
  },
  {
    "id": 38,
    "group": "Termine",
    "label": "Termine filtern",
    "active": false
  },
  {
    "id": 39,
    "group": "Termine",
    "label": "Termine exportieren",
    "active": false
  },
  {
    "id": 40,
    "group": "Termine",
    "label": "Termine Einstellungen verwalten",
    "active": false
  },
  {
    "id": 41,
    "group": "Mitglieder",
    "label": "Mitglieder anzeigen",
    "active": true
  },
  {
    "id": 42,
    "group": "Mitglieder",
    "label": "Mitglieder suchen",
    "active": true
  },
  {
    "id": 43,
    "group": "Mitglieder",
    "label": "Mitglieder erstellen",
    "active": true
  },
  {
    "id": 44,
    "group": "Mitglieder",
    "label": "Mitglieder bearbeiten",
    "active": false
  },
  {
    "id": 45,
    "group": "Mitglieder",
    "label": "Mitglieder löschen",
    "active": false
  },
  {
    "id": 46,
    "group": "Mitglieder",
    "label": "Mitglieder archivieren",
    "active": false
  },
  {
    "id": 47,
    "group": "Mitglieder",
    "label": "Mitglieder wiederherstellen",
    "active": false
  },
  {
    "id": 48,
    "group": "Mitglieder",
    "label": "Mitglieder filtern",
    "active": false
  },
  {
    "id": 49,
    "group": "Mitglieder",
    "label": "Mitglieder exportieren",
    "active": false
  },
  {
    "id": 50,
    "group": "Mitglieder",
    "label": "Mitglieder Einstellungen verwalten",
    "active": false
  },
  {
    "id": 51,
    "group": "Umfragen",
    "label": "Umfragen anzeigen",
    "active": false
  },
  {
    "id": 52,
    "group": "Umfragen",
    "label": "Umfragen suchen",
    "active": false
  },
  {
    "id": 53,
    "group": "Umfragen",
    "label": "Umfragen erstellen",
    "active": false
  },
  {
    "id": 54,
    "group": "Umfragen",
    "label": "Umfragen bearbeiten",
    "active": false
  },
  {
    "id": 55,
    "group": "Umfragen",
    "label": "Umfragen löschen",
    "active": false
  },
  {
    "id": 56,
    "group": "Umfragen",
    "label": "Umfragen archivieren",
    "active": false
  },
  {
    "id": 57,
    "group": "Umfragen",
    "label": "Umfragen wiederherstellen",
    "active": false
  },
  {
    "id": 58,
    "group": "Umfragen",
    "label": "Umfragen filtern",
    "active": false
  },
  {
    "id": 59,
    "group": "Umfragen",
    "label": "Umfragen exportieren",
    "active": false
  },
  {
    "id": 60,
    "group": "Umfragen",
    "label": "Umfragen Einstellungen verwalten",
    "active": false
  },
  {
    "id": 61,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten anzeigen",
    "active": true
  },
  {
    "id": 62,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten suchen",
    "active": true
  },
  {
    "id": 63,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten erstellen",
    "active": true
  },
  {
    "id": 64,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten bearbeiten",
    "active": false
  },
  {
    "id": 65,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten löschen",
    "active": false
  },
  {
    "id": 66,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten archivieren",
    "active": false
  },
  {
    "id": 67,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten wiederherstellen",
    "active": false
  },
  {
    "id": 68,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten filtern",
    "active": false
  },
  {
    "id": 69,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten exportieren",
    "active": false
  },
  {
    "id": 70,
    "group": "Ideen & Kummerkasten",
    "label": "Ideen & Kummerkasten Einstellungen verwalten",
    "active": false
  },
  {
    "id": 71,
    "group": "Protokolle",
    "label": "Protokolle anzeigen",
    "active": true
  },
  {
    "id": 72,
    "group": "Protokolle",
    "label": "Protokolle suchen",
    "active": true
  },
  {
    "id": 73,
    "group": "Protokolle",
    "label": "Protokolle erstellen",
    "active": true
  },
  {
    "id": 74,
    "group": "Protokolle",
    "label": "Protokolle bearbeiten",
    "active": false
  },
  {
    "id": 75,
    "group": "Protokolle",
    "label": "Protokolle löschen",
    "active": false
  },
  {
    "id": 76,
    "group": "Protokolle",
    "label": "Protokolle archivieren",
    "active": false
  },
  {
    "id": 77,
    "group": "Protokolle",
    "label": "Protokolle wiederherstellen",
    "active": false
  },
  {
    "id": 78,
    "group": "Protokolle",
    "label": "Protokolle filtern",
    "active": false
  },
  {
    "id": 79,
    "group": "Protokolle",
    "label": "Protokolle exportieren",
    "active": false
  },
  {
    "id": 80,
    "group": "Protokolle",
    "label": "Protokolle Einstellungen verwalten",
    "active": false
  },
  {
    "id": 81,
    "group": "Nachrichten",
    "label": "Nachrichten anzeigen",
    "active": true
  },
  {
    "id": 82,
    "group": "Nachrichten",
    "label": "Nachrichten suchen",
    "active": true
  },
  {
    "id": 83,
    "group": "Nachrichten",
    "label": "Nachrichten erstellen",
    "active": false
  },
  {
    "id": 84,
    "group": "Nachrichten",
    "label": "Nachrichten bearbeiten",
    "active": false
  },
  {
    "id": 85,
    "group": "Nachrichten",
    "label": "Nachrichten löschen",
    "active": false
  },
  {
    "id": 86,
    "group": "Nachrichten",
    "label": "Nachrichten archivieren",
    "active": false
  },
  {
    "id": 87,
    "group": "Nachrichten",
    "label": "Nachrichten wiederherstellen",
    "active": false
  },
  {
    "id": 88,
    "group": "Nachrichten",
    "label": "Nachrichten filtern",
    "active": false
  },
  {
    "id": 89,
    "group": "Nachrichten",
    "label": "Nachrichten exportieren",
    "active": false
  },
  {
    "id": 90,
    "group": "Nachrichten",
    "label": "Nachrichten Einstellungen verwalten",
    "active": false
  },
  {
    "id": 91,
    "group": "Teamchat",
    "label": "Teamchat anzeigen",
    "active": false
  },
  {
    "id": 92,
    "group": "Teamchat",
    "label": "Teamchat suchen",
    "active": false
  },
  {
    "id": 93,
    "group": "Teamchat",
    "label": "Teamchat erstellen",
    "active": false
  },
  {
    "id": 94,
    "group": "Teamchat",
    "label": "Teamchat bearbeiten",
    "active": false
  },
  {
    "id": 95,
    "group": "Teamchat",
    "label": "Teamchat löschen",
    "active": false
  },
  {
    "id": 96,
    "group": "Teamchat",
    "label": "Teamchat archivieren",
    "active": false
  },
  {
    "id": 97,
    "group": "Teamchat",
    "label": "Teamchat wiederherstellen",
    "active": false
  },
  {
    "id": 98,
    "group": "Teamchat",
    "label": "Teamchat filtern",
    "active": false
  },
  {
    "id": 99,
    "group": "Teamchat",
    "label": "Teamchat exportieren",
    "active": false
  },
  {
    "id": 100,
    "group": "Teamchat",
    "label": "Teamchat Einstellungen verwalten",
    "active": false
  },
  {
    "id": 101,
    "group": "Website & Brett",
    "label": "Website & Brett anzeigen",
    "active": true
  },
  {
    "id": 102,
    "group": "Website & Brett",
    "label": "Website & Brett suchen",
    "active": true
  },
  {
    "id": 103,
    "group": "Website & Brett",
    "label": "Website & Brett erstellen",
    "active": true
  },
  {
    "id": 104,
    "group": "Website & Brett",
    "label": "Website & Brett bearbeiten",
    "active": true
  },
  {
    "id": 105,
    "group": "Website & Brett",
    "label": "Website & Brett löschen",
    "active": true
  },
  {
    "id": 106,
    "group": "Website & Brett",
    "label": "Website & Brett archivieren",
    "active": true
  },
  {
    "id": 107,
    "group": "Website & Brett",
    "label": "Website & Brett wiederherstellen",
    "active": true
  },
  {
    "id": 108,
    "group": "Website & Brett",
    "label": "Website & Brett filtern",
    "active": false
  },
  {
    "id": 109,
    "group": "Website & Brett",
    "label": "Website & Brett exportieren",
    "active": false
  },
  {
    "id": 110,
    "group": "Website & Brett",
    "label": "Website & Brett Einstellungen verwalten",
    "active": false
  },
  {
    "id": 111,
    "group": "Design",
    "label": "Design anzeigen",
    "active": false
  },
  {
    "id": 112,
    "group": "Design",
    "label": "Design suchen",
    "active": false
  },
  {
    "id": 113,
    "group": "Design",
    "label": "Design erstellen",
    "active": false
  },
  {
    "id": 114,
    "group": "Design",
    "label": "Design bearbeiten",
    "active": false
  },
  {
    "id": 115,
    "group": "Design",
    "label": "Design löschen",
    "active": false
  },
  {
    "id": 116,
    "group": "Design",
    "label": "Design archivieren",
    "active": false
  },
  {
    "id": 117,
    "group": "Design",
    "label": "Design wiederherstellen",
    "active": false
  },
  {
    "id": 118,
    "group": "Design",
    "label": "Design filtern",
    "active": false
  },
  {
    "id": 119,
    "group": "Design",
    "label": "Design exportieren",
    "active": false
  },
  {
    "id": 120,
    "group": "Design",
    "label": "Design Einstellungen verwalten",
    "active": false
  },
  {
    "id": 121,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien anzeigen",
    "active": false
  },
  {
    "id": 122,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien suchen",
    "active": false
  },
  {
    "id": 123,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien erstellen",
    "active": false
  },
  {
    "id": 124,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien bearbeiten",
    "active": false
  },
  {
    "id": 125,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien löschen",
    "active": false
  },
  {
    "id": 126,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien archivieren",
    "active": false
  },
  {
    "id": 127,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien wiederherstellen",
    "active": false
  },
  {
    "id": 128,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien filtern",
    "active": false
  },
  {
    "id": 129,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien exportieren",
    "active": false
  },
  {
    "id": 130,
    "group": "Dateien & Medien",
    "label": "Dateien & Medien Einstellungen verwalten",
    "active": false
  },
  {
    "id": 131,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen anzeigen",
    "active": false
  },
  {
    "id": 132,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen suchen",
    "active": false
  },
  {
    "id": 133,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen erstellen",
    "active": false
  },
  {
    "id": 134,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen bearbeiten",
    "active": false
  },
  {
    "id": 135,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen löschen",
    "active": false
  },
  {
    "id": 136,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen archivieren",
    "active": false
  },
  {
    "id": 137,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen wiederherstellen",
    "active": false
  },
  {
    "id": 138,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen filtern",
    "active": false
  },
  {
    "id": 139,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen exportieren",
    "active": false
  },
  {
    "id": 140,
    "group": "Benachrichtigungen",
    "label": "Benachrichtigungen Einstellungen verwalten",
    "active": false
  },
  {
    "id": 141,
    "group": "Datenschutz",
    "label": "Datenschutz anzeigen",
    "active": false
  },
  {
    "id": 142,
    "group": "Datenschutz",
    "label": "Datenschutz suchen",
    "active": false
  },
  {
    "id": 143,
    "group": "Datenschutz",
    "label": "Datenschutz erstellen",
    "active": false
  },
  {
    "id": 144,
    "group": "Datenschutz",
    "label": "Datenschutz bearbeiten",
    "active": false
  },
  {
    "id": 145,
    "group": "Datenschutz",
    "label": "Datenschutz löschen",
    "active": false
  },
  {
    "id": 146,
    "group": "Datenschutz",
    "label": "Datenschutz archivieren",
    "active": false
  },
  {
    "id": 147,
    "group": "Datenschutz",
    "label": "Datenschutz wiederherstellen",
    "active": false
  },
  {
    "id": 148,
    "group": "Datenschutz",
    "label": "Datenschutz filtern",
    "active": false
  },
  {
    "id": 149,
    "group": "Datenschutz",
    "label": "Datenschutz exportieren",
    "active": false
  },
  {
    "id": 150,
    "group": "Datenschutz",
    "label": "Datenschutz Einstellungen verwalten",
    "active": false
  },
  {
    "id": 151,
    "group": "Sicherheit",
    "label": "Sicherheit anzeigen",
    "active": false
  },
  {
    "id": 152,
    "group": "Sicherheit",
    "label": "Sicherheit suchen",
    "active": false
  },
  {
    "id": 153,
    "group": "Sicherheit",
    "label": "Sicherheit erstellen",
    "active": false
  },
  {
    "id": 154,
    "group": "Sicherheit",
    "label": "Sicherheit bearbeiten",
    "active": false
  },
  {
    "id": 155,
    "group": "Sicherheit",
    "label": "Sicherheit löschen",
    "active": false
  },
  {
    "id": 156,
    "group": "Sicherheit",
    "label": "Sicherheit archivieren",
    "active": false
  },
  {
    "id": 157,
    "group": "Sicherheit",
    "label": "Sicherheit wiederherstellen",
    "active": false
  },
  {
    "id": 158,
    "group": "Sicherheit",
    "label": "Sicherheit filtern",
    "active": false
  },
  {
    "id": 159,
    "group": "Sicherheit",
    "label": "Sicherheit exportieren",
    "active": false
  },
  {
    "id": 160,
    "group": "Sicherheit",
    "label": "Sicherheit Einstellungen verwalten",
    "active": false
  },
  {
    "id": 161,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll anzeigen",
    "active": false
  },
  {
    "id": 162,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll suchen",
    "active": false
  },
  {
    "id": 163,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll erstellen",
    "active": false
  },
  {
    "id": 164,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll bearbeiten",
    "active": false
  },
  {
    "id": 165,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll löschen",
    "active": false
  },
  {
    "id": 166,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll archivieren",
    "active": false
  },
  {
    "id": 167,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll wiederherstellen",
    "active": false
  },
  {
    "id": 168,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll filtern",
    "active": false
  },
  {
    "id": 169,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll exportieren",
    "active": false
  },
  {
    "id": 170,
    "group": "Aktivitätsprotokoll",
    "label": "Aktivitätsprotokoll Einstellungen verwalten",
    "active": false
  },
  {
    "id": 171,
    "group": "Statistiken",
    "label": "Statistiken anzeigen",
    "active": false
  },
  {
    "id": 172,
    "group": "Statistiken",
    "label": "Statistiken suchen",
    "active": false
  },
  {
    "id": 173,
    "group": "Statistiken",
    "label": "Statistiken erstellen",
    "active": false
  },
  {
    "id": 174,
    "group": "Statistiken",
    "label": "Statistiken bearbeiten",
    "active": false
  },
  {
    "id": 175,
    "group": "Statistiken",
    "label": "Statistiken löschen",
    "active": false
  },
  {
    "id": 176,
    "group": "Statistiken",
    "label": "Statistiken archivieren",
    "active": false
  },
  {
    "id": 177,
    "group": "Statistiken",
    "label": "Statistiken wiederherstellen",
    "active": false
  },
  {
    "id": 178,
    "group": "Statistiken",
    "label": "Statistiken filtern",
    "active": false
  },
  {
    "id": 179,
    "group": "Statistiken",
    "label": "Statistiken exportieren",
    "active": false
  },
  {
    "id": 180,
    "group": "Statistiken",
    "label": "Statistiken Einstellungen verwalten",
    "active": false
  },
  {
    "id": 181,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung anzeigen",
    "active": false
  },
  {
    "id": 182,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung suchen",
    "active": false
  },
  {
    "id": 183,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung erstellen",
    "active": false
  },
  {
    "id": 184,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung bearbeiten",
    "active": false
  },
  {
    "id": 185,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung löschen",
    "active": false
  },
  {
    "id": 186,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung archivieren",
    "active": false
  },
  {
    "id": 187,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung wiederherstellen",
    "active": false
  },
  {
    "id": 188,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung filtern",
    "active": false
  },
  {
    "id": 189,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung exportieren",
    "active": false
  },
  {
    "id": 190,
    "group": "Datenverwaltung",
    "label": "Datenverwaltung Einstellungen verwalten",
    "active": false
  },
  {
    "id": 191,
    "group": "Systemstatus",
    "label": "Systemstatus anzeigen",
    "active": false
  },
  {
    "id": 192,
    "group": "Systemstatus",
    "label": "Systemstatus suchen",
    "active": false
  },
  {
    "id": 193,
    "group": "Systemstatus",
    "label": "Systemstatus erstellen",
    "active": false
  },
  {
    "id": 194,
    "group": "Systemstatus",
    "label": "Systemstatus bearbeiten",
    "active": false
  },
  {
    "id": 195,
    "group": "Systemstatus",
    "label": "Systemstatus löschen",
    "active": false
  },
  {
    "id": 196,
    "group": "Systemstatus",
    "label": "Systemstatus archivieren",
    "active": false
  },
  {
    "id": 197,
    "group": "Systemstatus",
    "label": "Systemstatus wiederherstellen",
    "active": false
  },
  {
    "id": 198,
    "group": "Systemstatus",
    "label": "Systemstatus filtern",
    "active": false
  },
  {
    "id": 199,
    "group": "Systemstatus",
    "label": "Systemstatus exportieren",
    "active": false
  },
  {
    "id": 200,
    "group": "Systemstatus",
    "label": "Systemstatus Einstellungen verwalten",
    "active": false
  },
  {
    "id": 201,
    "group": "Wartung",
    "label": "Wartung anzeigen",
    "active": false
  },
  {
    "id": 202,
    "group": "Wartung",
    "label": "Wartung suchen",
    "active": false
  },
  {
    "id": 203,
    "group": "Wartung",
    "label": "Wartung erstellen",
    "active": false
  },
  {
    "id": 204,
    "group": "Wartung",
    "label": "Wartung bearbeiten",
    "active": false
  },
  {
    "id": 205,
    "group": "Wartung",
    "label": "Wartung löschen",
    "active": false
  },
  {
    "id": 206,
    "group": "Wartung",
    "label": "Wartung archivieren",
    "active": false
  },
  {
    "id": 207,
    "group": "Wartung",
    "label": "Wartung wiederherstellen",
    "active": false
  },
  {
    "id": 208,
    "group": "Wartung",
    "label": "Wartung filtern",
    "active": false
  },
  {
    "id": 209,
    "group": "Wartung",
    "label": "Wartung exportieren",
    "active": false
  },
  {
    "id": 210,
    "group": "Wartung",
    "label": "Wartung Einstellungen verwalten",
    "active": false
  },
  {
    "id": 211,
    "group": "Vorlagen",
    "label": "Vorlagen anzeigen",
    "active": false
  },
  {
    "id": 212,
    "group": "Vorlagen",
    "label": "Vorlagen suchen",
    "active": false
  },
  {
    "id": 213,
    "group": "Vorlagen",
    "label": "Vorlagen erstellen",
    "active": false
  },
  {
    "id": 214,
    "group": "Vorlagen",
    "label": "Vorlagen bearbeiten",
    "active": false
  },
  {
    "id": 215,
    "group": "Vorlagen",
    "label": "Vorlagen löschen",
    "active": false
  },
  {
    "id": 216,
    "group": "Vorlagen",
    "label": "Vorlagen archivieren",
    "active": false
  },
  {
    "id": 217,
    "group": "Vorlagen",
    "label": "Vorlagen wiederherstellen",
    "active": false
  },
  {
    "id": 218,
    "group": "Vorlagen",
    "label": "Vorlagen filtern",
    "active": false
  },
  {
    "id": 219,
    "group": "Vorlagen",
    "label": "Vorlagen exportieren",
    "active": false
  },
  {
    "id": 220,
    "group": "Vorlagen",
    "label": "Vorlagen Einstellungen verwalten",
    "active": false
  },
  {
    "id": 221,
    "group": "Automatisierung",
    "label": "Automatisierung anzeigen",
    "active": false
  },
  {
    "id": 222,
    "group": "Automatisierung",
    "label": "Automatisierung suchen",
    "active": false
  },
  {
    "id": 223,
    "group": "Automatisierung",
    "label": "Automatisierung erstellen",
    "active": false
  },
  {
    "id": 224,
    "group": "Automatisierung",
    "label": "Automatisierung bearbeiten",
    "active": false
  },
  {
    "id": 225,
    "group": "Automatisierung",
    "label": "Automatisierung löschen",
    "active": false
  },
  {
    "id": 226,
    "group": "Automatisierung",
    "label": "Automatisierung archivieren",
    "active": false
  },
  {
    "id": 227,
    "group": "Automatisierung",
    "label": "Automatisierung wiederherstellen",
    "active": false
  },
  {
    "id": 228,
    "group": "Automatisierung",
    "label": "Automatisierung filtern",
    "active": false
  },
  {
    "id": 229,
    "group": "Automatisierung",
    "label": "Automatisierung exportieren",
    "active": false
  },
  {
    "id": 230,
    "group": "Automatisierung",
    "label": "Automatisierung Einstellungen verwalten",
    "active": false
  },
  {
    "id": 231,
    "group": "Freigaben",
    "label": "Freigaben anzeigen",
    "active": false
  },
  {
    "id": 232,
    "group": "Freigaben",
    "label": "Freigaben suchen",
    "active": false
  },
  {
    "id": 233,
    "group": "Freigaben",
    "label": "Freigaben erstellen",
    "active": false
  },
  {
    "id": 234,
    "group": "Freigaben",
    "label": "Freigaben bearbeiten",
    "active": false
  },
  {
    "id": 235,
    "group": "Freigaben",
    "label": "Freigaben löschen",
    "active": false
  },
  {
    "id": 236,
    "group": "Freigaben",
    "label": "Freigaben archivieren",
    "active": false
  },
  {
    "id": 237,
    "group": "Freigaben",
    "label": "Freigaben wiederherstellen",
    "active": false
  },
  {
    "id": 238,
    "group": "Freigaben",
    "label": "Freigaben filtern",
    "active": false
  },
  {
    "id": 239,
    "group": "Freigaben",
    "label": "Freigaben exportieren",
    "active": false
  },
  {
    "id": 240,
    "group": "Freigaben",
    "label": "Freigaben Einstellungen verwalten",
    "active": false
  },
  {
    "id": 241,
    "group": "Archiv",
    "label": "Archiv anzeigen",
    "active": false
  },
  {
    "id": 242,
    "group": "Archiv",
    "label": "Archiv suchen",
    "active": false
  },
  {
    "id": 243,
    "group": "Archiv",
    "label": "Archiv erstellen",
    "active": false
  },
  {
    "id": 244,
    "group": "Archiv",
    "label": "Archiv bearbeiten",
    "active": false
  },
  {
    "id": 245,
    "group": "Archiv",
    "label": "Archiv löschen",
    "active": false
  },
  {
    "id": 246,
    "group": "Archiv",
    "label": "Archiv archivieren",
    "active": false
  },
  {
    "id": 247,
    "group": "Archiv",
    "label": "Archiv wiederherstellen",
    "active": false
  },
  {
    "id": 248,
    "group": "Archiv",
    "label": "Archiv filtern",
    "active": false
  },
  {
    "id": 249,
    "group": "Archiv",
    "label": "Archiv exportieren",
    "active": false
  },
  {
    "id": 250,
    "group": "Archiv",
    "label": "Archiv Einstellungen verwalten",
    "active": false
  },
  {
    "id": 251,
    "group": "Suche & Filter",
    "label": "Suche & Filter anzeigen",
    "active": false
  },
  {
    "id": 252,
    "group": "Suche & Filter",
    "label": "Suche & Filter suchen",
    "active": false
  },
  {
    "id": 253,
    "group": "Suche & Filter",
    "label": "Suche & Filter erstellen",
    "active": false
  },
  {
    "id": 254,
    "group": "Suche & Filter",
    "label": "Suche & Filter bearbeiten",
    "active": false
  },
  {
    "id": 255,
    "group": "Suche & Filter",
    "label": "Suche & Filter löschen",
    "active": false
  },
  {
    "id": 256,
    "group": "Suche & Filter",
    "label": "Suche & Filter archivieren",
    "active": false
  },
  {
    "id": 257,
    "group": "Suche & Filter",
    "label": "Suche & Filter wiederherstellen",
    "active": false
  },
  {
    "id": 258,
    "group": "Suche & Filter",
    "label": "Suche & Filter filtern",
    "active": false
  },
  {
    "id": 259,
    "group": "Suche & Filter",
    "label": "Suche & Filter exportieren",
    "active": false
  },
  {
    "id": 260,
    "group": "Suche & Filter",
    "label": "Suche & Filter Einstellungen verwalten",
    "active": false
  },
  {
    "id": 261,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit anzeigen",
    "active": false
  },
  {
    "id": 262,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit suchen",
    "active": false
  },
  {
    "id": 263,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit erstellen",
    "active": false
  },
  {
    "id": 264,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit bearbeiten",
    "active": false
  },
  {
    "id": 265,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit löschen",
    "active": false
  },
  {
    "id": 266,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit archivieren",
    "active": false
  },
  {
    "id": 267,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit wiederherstellen",
    "active": false
  },
  {
    "id": 268,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit filtern",
    "active": false
  },
  {
    "id": 269,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit exportieren",
    "active": false
  },
  {
    "id": 270,
    "group": "Mehrsprachigkeit",
    "label": "Mehrsprachigkeit Einstellungen verwalten",
    "active": false
  },
  {
    "id": 271,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit anzeigen",
    "active": false
  },
  {
    "id": 272,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit suchen",
    "active": false
  },
  {
    "id": 273,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit erstellen",
    "active": false
  },
  {
    "id": 274,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit bearbeiten",
    "active": false
  },
  {
    "id": 275,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit löschen",
    "active": false
  },
  {
    "id": 276,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit archivieren",
    "active": false
  },
  {
    "id": 277,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit wiederherstellen",
    "active": false
  },
  {
    "id": 278,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit filtern",
    "active": false
  },
  {
    "id": 279,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit exportieren",
    "active": false
  },
  {
    "id": 280,
    "group": "Barrierefreiheit",
    "label": "Barrierefreiheit Einstellungen verwalten",
    "active": false
  },
  {
    "id": 281,
    "group": "Integrationen",
    "label": "Integrationen anzeigen",
    "active": false
  },
  {
    "id": 282,
    "group": "Integrationen",
    "label": "Integrationen suchen",
    "active": false
  },
  {
    "id": 283,
    "group": "Integrationen",
    "label": "Integrationen erstellen",
    "active": false
  },
  {
    "id": 284,
    "group": "Integrationen",
    "label": "Integrationen bearbeiten",
    "active": false
  },
  {
    "id": 285,
    "group": "Integrationen",
    "label": "Integrationen löschen",
    "active": false
  },
  {
    "id": 286,
    "group": "Integrationen",
    "label": "Integrationen archivieren",
    "active": false
  },
  {
    "id": 287,
    "group": "Integrationen",
    "label": "Integrationen wiederherstellen",
    "active": false
  },
  {
    "id": 288,
    "group": "Integrationen",
    "label": "Integrationen filtern",
    "active": false
  },
  {
    "id": 289,
    "group": "Integrationen",
    "label": "Integrationen exportieren",
    "active": false
  },
  {
    "id": 290,
    "group": "Integrationen",
    "label": "Integrationen Einstellungen verwalten",
    "active": false
  },
  {
    "id": 291,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support anzeigen",
    "active": false
  },
  {
    "id": 292,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support suchen",
    "active": false
  },
  {
    "id": 293,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support erstellen",
    "active": false
  },
  {
    "id": 294,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support bearbeiten",
    "active": false
  },
  {
    "id": 295,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support löschen",
    "active": false
  },
  {
    "id": 296,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support archivieren",
    "active": false
  },
  {
    "id": 297,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support wiederherstellen",
    "active": false
  },
  {
    "id": 298,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support filtern",
    "active": false
  },
  {
    "id": 299,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support exportieren",
    "active": false
  },
  {
    "id": 300,
    "group": "Hilfe & Support",
    "label": "Hilfe & Support Einstellungen verwalten",
    "active": false
  }
] as const;
const groups = [...new Set(tools.map((tool) => tool.group))];

export function AdminToolsPanel() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("Alle Bereiche");
  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("de");
    return tools.filter((tool) =>
      (group === "Alle Bereiche" || tool.group === group) &&
      (!term || tool.label.toLocaleLowerCase("de").includes(term) || tool.group.toLocaleLowerCase("de").includes(term))
    );
  }, [query, group]);
  const activeCount = tools.filter((tool) => tool.active).length;

  return (
    <section className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4"><p className="text-sm text-ink-soft">Verwaltungsoptionen</p><p className="text-3xl font-extrabold">300</p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-sm text-ink-soft">Bereits teilweise vorhanden</p><p className="text-3xl font-extrabold">{activeCount}</p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-sm text-ink-soft">Bereiche</p><p className="text-3xl font-extrabold">{groups.length}</p></div>
      </div>
      <div className="rounded-xl border border-pin/30 bg-secondary p-4 text-sm">
        <strong>Ausbaustand:</strong> Die Übersicht enthält 300 Verwaltungsoptionen in 30 Bereichen. „Teilweise vorhanden“ kennzeichnet Optionen, für die es bereits verwandte Verwaltungsfunktionen gibt; das bedeutet nicht, dass jede einzelne Aktion fertig ist. „Ausbau“ kennzeichnet Katalogpunkte, deren vollständige Umsetzung noch aussteht. Es werden keine nicht vorhandenen Funktionen vorgetäuscht und keine Datenbankrechte verändert.
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Verwaltungsoption suchen …" className="pl-9" /></div>
        <select value={group} onChange={(e) => setGroup(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option>Alle Bereiche</option>{groups.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to="/kasten" className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-sm font-semibold"><Lightbulb className="size-4" /> Kummerkasten</Link>
        <Link to="/protokolle" className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-sm font-semibold"><ClipboardList className="size-4" /> Protokolle</Link>
        <Link to="/nachrichten" className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-sm font-semibold"><MessageSquare className="size-4" /> Nachrichten</Link>
      </div>
      <p className="text-sm text-ink-soft">{visible.length} von 300 Verwaltungsoptionen</p>
      <div className="grid gap-2 md:grid-cols-2">
        {visible.map((tool) => (
          <div key={tool.id} className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-3">
            <div className="min-w-0"><p className="text-xs text-ink-soft">{tool.group} · #{String(tool.id).padStart(3,"0")}</p><p className="font-semibold">{tool.label}</p></div>
            <Badge variant={tool.active ? "default" : "outline"}>{tool.active ? "Teilweise vorhanden" : "Ausbau geplant"}</Badge>
          </div>
        ))}
      </div>
      {visible.length === 0 && <p className="py-8 text-center text-sm text-ink-soft">Keine passenden Verwaltungsoptionen gefunden.</p>}
    </section>
  );
}
