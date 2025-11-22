import React from 'react';

export enum ServiceType {
  SPEECH_THERAPY = 'Speech Therapy',
  OCCUPATIONAL_THERAPY = 'Occupational Therapy',
  ABA_THERAPY = 'ABA Therapy',
  PHYSICAL_THERAPY = 'Physical Therapy'
}

export enum PatientStatus {
  NEW = 'New Patient',
  ELIGIBILITY_CHECK = 'Eligibility Check',
  AUTH_REQUIRED = 'Auth Required',
  AUTH_REQUESTED = 'Auth Requested',
  READY_FOR_SERVICE = 'Ready for Service',
  ACTIVE = 'Active',
  DISCHARGED = 'Discharged',
  PENDING_APPROVAL = 'Pending Approval'
}

export type AuthFrequency = 'Daily' | 'Twice Daily' | 'Weekly' | 'Custom Date';

export interface InsurancePayer {
  id: string;
  name: string;
  payerId: string;
  defaultTimelyFiling: number;
}

export interface InsuranceRate {
  payerId: string;
  payerName: string;
  amount: number;
}

export interface PatientRate {
  patientId: string;
  patientName: string;
  amount: number;
}

export interface ProviderRate {
  providerId: string;
  providerName: string;
  payerId?: string; 
  rate: number;
}

export interface CptCode {
  id: string; 
  code: string;
  description: string;
  serviceType: ServiceType;
  defaultBilledAmount: number;
  insuranceAllowedAmounts: InsuranceRate[];
  patientAllowedAmounts: PatientRate[];
  providerRates: ProviderRate[];
}

export interface DiagnosisCode {
  id: string;
  code: string;
  description: string;
  effectiveDate: string;
  endDate?: string;
}

export interface BillingSettings {
  acceptAssignment: boolean;
  submissionReason: '1 - Original' | '7 - Replacement' | '8 - Void';
  originalRefNumber?: string;
  priorAuthNumber?: string;
  isEmploymentAccident: boolean;
  isAutoAccident: boolean;
  autoAccidentState?: string;
  isOtherAccident: boolean;
  outsideLab: boolean;
}

export interface InsuranceDetails {
  providerName: string;
  payerId: string;
  policyNumber: string;
  groupNumber?: string;
  policyHolderName: string;
  policyHolderDob?: string;
  relationToPatient: 'Self' | 'Spouse' | 'Child' | 'Other';
  copay: number;
  coinsurancePercentage: number;
  deductibleIndividual: number;
  deductibleFamily: number;
  oopMaxIndividual: number;
  oopMaxFamily: number;
  policyType: 'Calendar Year' | 'Contract Year';
  authRequired: boolean;
  notes?: string;
}

export interface Document {
  id: string;
  patientId?: string; 
  patientName?: string;
  name: string;
  type: 'Insurance Card' | 'Referral' | 'Evaluation' | 'Auth Letter' | 'Eligibility' | 'Provider License' | 'Other';
  category: 'Intake' | 'Auth' | 'Clinical' | 'Financial' | 'Credentialing';
  label?: string;
  dateUploaded: string;
  size: string;
  url?: string; 
}

export interface EligibilityVerification {
  isVerified: boolean;
  verifiedDate?: string;
  verifiedBy?: string;
  planDeductible: number;
  planCopay: number;
  planCoinsurance: number;
  planOopMax: number;
  deductibleAccumulated: number;
  oopAccumulated: number;
  allowedAmountEstimate: number;
  estimatedPatientCost: number;
  notes: string;
}

export interface LogEntry {
  id: string;
  date: string;
  text: string;
  author: string;
  type: 'Auth' | 'General' | 'System' | 'Financial';
  isSystemLog: boolean;
}

export interface CptCodeRequest {
  code: string;
  unitsRequested: number;
  unitsApproved: number;
  description?: string;
}

export interface Authorization {
  id: string;
  patientId: string;
  insuranceName: string;
  status: 'Pending' | 'In Review' | 'Approved' | 'Denied' | 'Partial';
  authNumber?: string;
  startDate?: string;
  endDate?: string;
  requestedCodes: CptCodeRequest[];
  notes: string;
  documents: Document[];
  dateRequested: string;
  nextFollowUp: string;
}

export interface Provider {
  id: string;
  name: string;
  npi: string;
  specialty: string;
  email: string;
  phone: string;
  caqhId?: string;
  pecosId?: string;
  taxId?: string;
  stateLicense?: string;
  activePayers?: string[];
  credentialingDocs?: Document[];
}

export interface Permission {
  module: string;
  canView: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface Role {
  id: string;
  name: string;
  permissions: Permission[];
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Inactive';
  password?: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
}

export interface PortalSettings {
  isEnabled: boolean;
  allowAppointmentBooking: boolean;
  allowViewClaims: boolean;
  allowViewHistory: boolean;
}

export interface Patient {
  id: string; 
  mrn: string; 
  firstName: string;
  lastName: string;
  sex: 'Male' | 'Female' | 'Other';
  dateOfBirth: string;
  email: string;
  phone: string;
  address?: Address;
  emergencyContact?: EmergencyContact;
  primaryLanguage?: string;
  servicesRequested: ServiceType[];
  diagnosisCodes: string[];
  symptoms: string;
  dateAdded: string;
  status: PatientStatus;
  insurance: InsuranceDetails;
  billingSettings?: BillingSettings;
  documents: Document[];
  eligibility: EligibilityVerification;
  logs: LogEntry[]; 
  authSubmissionDate?: string;
  authFollowUpFreq?: AuthFrequency;
  nextFollowUpDate?: string;
  activeAuthId?: string;
  portalSettings?: PortalSettings; 
}

export type AppointmentStatus = 'Scheduled' | 'Arrived' | 'Seen' | 'No Show' | 'Cancelled' | 'Notes Added';
export type AppointmentType = 'In-Office' | 'Video' | 'Audio' | 'Home';

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  providerId: string;
  serviceType: ServiceType | string; 
  appointmentType: AppointmentType; // New Field
  locationCode?: string; // CMS POS (e.g. 02, 11)
  modifier?: string; // CMS Modifier (e.g. 95, GT)
  eventType?: string; 
  startDate: string; 
  endDate: string;   
  startTime: string; 
  endTime: string;   
  status: AppointmentStatus;
  notes?: string;
  transcription?: string; // Saved text from video call
  isRecurring?: boolean;
  recurrencePattern?: 'Daily' | 'Weekly' | 'Monthly' | 'Custom';
  recurrenceEndDate?: string;
  recurrenceCustomDates?: string[]; 
  exceptionDates?: string[]; 
}

export type NoteFieldType = 'text' | 'textarea' | 'checkbox' | 'multicheckbox' | 'select' | 'date' | 'header';

export type FieldWidth = '100%' | '50%' | '33%' | '25%';

export interface NoteTemplateField {
  id: string;
  label: string;
  type: NoteFieldType;
  options?: string[]; 
  width?: FieldWidth; 
  required: boolean;
}

export interface NoteSection {
  id: string;
  title: string;
  fields: NoteTemplateField[];
}

export interface NoteTemplate {
  id: string;
  name: string;
  serviceType: ServiceType | 'General';
  headerText?: string;
  footerText?: string;
  sections: NoteSection[];
}

export interface BilledCpt {
  code: string;
  units: number;
  rate: number;
}

export interface ClinicalNote {
  id: string;
  patientId: string;
  appointmentId?: string;
  templateId: string;
  templateName: string;
  dateCreated: string;
  providerName: string;
  content: Record<string, any>; 
  billedCodes?: BilledCpt[];
  isSigned: boolean;
}

export type VisitStatus = 'Pending' | 'Locked' | 'Billed' | 'Paid' | 'Missing Information';

export interface Visit {
  id: string;
  dateOfService: string;
  patientId: string;
  patientName: string;
  providerId: string;
  providerName: string;
  noteId: string;
  diagnosisCodes: string[];
  cptCodes: BilledCpt[];
  totalCharges: number;
  status: VisitStatus;
  claimId?: string;
  billedDate?: string;
}

export interface Claim {
  id: string;
  dateCreated: string;
  status: 'Draft' | 'Submitted' | 'Accepted' | 'Rejected' | 'Paid';
  visitIds: string[];
  totalAmount: number;
  payerId: string;
  cms1500Data?: any; 
}

export interface CalendarSettingsConfig {
  allowOverlap: boolean;
  syncGoogle: boolean;
  syncOutlook: boolean;
  startHour: number;
  endHour: number;
}

export interface PayrollDetail {
  date: string;
  patient: string;
  cpt: string;
  rate: number;
}

export interface PayrollEntry {
  providerId: string;
  providerName: string;
  totalVisits: number;
  totalPayable: number;
  details: PayrollDetail[];
}