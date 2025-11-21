
import { Patient } from "../types";

// This service now runs locally without external APIs
export const generatePatientEmail = async (patient: Patient): Promise<string> => {
  
  const copayText = patient.insurance.copay > 0 ? `$${patient.insurance.copay}` : 'covered at 100% after deductible';
  const deductibleText = `$${patient.insurance.deductibleIndividual}`;
  const oopText = `$${patient.insurance.oopMaxIndividual}`;
  
  const authStatus = patient.insurance.authRequired 
    ? "Your insurance requires prior authorization. Our team has already initiated this request." 
    : "No prior authorization is required for your plan.";

  const services = patient.servicesRequested.join(' and ');

  // Standard Template
  const emailDraft = `Subject: Financial Estimate for ${services}

Dear ${patient.firstName} ${patient.lastName} (or Guardian),

Thank you for choosing TheraFlow for your ${services} needs. We have verified your insurance benefits with ${patient.insurance.providerName}.

Based on the information provided by your insurance carrier, here is an estimate of your financial responsibility:

Plan Details:
- Deductible (Individual): ${deductibleText}
- Out-of-Pocket Max: ${oopText}
- Co-pay/Co-insurance per session: ${copayText}

Authorization Status:
${authStatus}

Next Steps:
We are currently preparing your file for the initial evaluation. Please ensure all intake forms uploaded in the portal are complete.

If you have questions regarding this estimate, please reply to this email or call our billing department.

Sincerely,

TheraFlow Financial Coordinator
(555) 123-4567`;

  // Simulate a short delay to mimic processing
  return new Promise((resolve) => {
    setTimeout(() => resolve(emailDraft), 500);
  });
};
