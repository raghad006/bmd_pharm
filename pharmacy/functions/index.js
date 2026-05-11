const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

/**
 * FHIR Receiver Cloud Function
 * 
 * This endpoint receives MedicationRequest FHIR resources from the Django backend
 * and stores them in Firestore for the Pharmacy UI to display.
 * 
 * Expected FIREBASE_URL format:
 * https://us-central1-pharmacy-system-e185c.cloudfunctions.net/fhirReceiver
 */
exports.fhirReceiver = functions.https.onRequest(async (req, res) => {
    // Only allow POST (for security and standards)
    if (req.method !== 'POST') {
        return res.status(405).send('Method Not Allowed');
    }

    const fhirResource = req.body;

    // Verify it's a FHIR MedicationRequest
    if (fhirResource.resourceType !== 'MedicationRequest') {
        return res.status(400).json({ 
            error: 'Invalid FHIR Resource',
            message: 'Expected resourceType: MedicationRequest',
            received: fhirResource.resourceType
        });
    }

    try {
        // Extract patient information from FHIR resource
        const patientReference = fhirResource.subject?.reference || 'Unknown';
        const medicationName = fhirResource.medicationCodeableConcept?.text || 
                               fhirResource.medicationCodeableConcept?.coding?.[0]?.display ||
                               'Unknown Medication';
        
        const dosageInstruction = fhirResource.dosageInstruction?.[0]?.text || 
                                   fhirResource.dosageInstruction?.[0]?.doseAndRate?.[0]?.doseQuantity?.value + 
                                   ' ' + (fhirResource.dosageInstruction?.[0]?.doseAndRate?.[0]?.doseQuantity?.unit || '');
        
        const prescriber = fhirResource.requester?.display || 'Unknown Prescriber';
        
        // Save to Firestore - Pharmacy UI will see this instantly
        await admin.firestore().collection('incoming_prescriptions').doc(fhirResource.id).set({
            // FHIR Resource data
            ...fhirResource,
            
            // Custom fields for Pharmacy UI
            status: 'received',
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
            
            // Parsed fields for easy display
            patientReference,
            medicationName,
            dosageInstruction,
            prescriber,
            
            // Processing status
            pharmacyStatus: 'pending', // pending, dispensed, substitution_suggested, rejected
            dispensedAt: null,
            dispensedBy: null,
            notes: ''
        });
        
        console.log(`Received FHIR MedicationRequest: ${fhirResource.id}`);
        
        return res.status(200).json({ 
            success: true, 
            message: "Order Received",
            prescriptionId: fhirResource.id
        });
    } catch (error) {
        console.error('Error processing FHIR resource:', error);
        return res.status(500).send(error.message);
    }
});

/**
 * Health check endpoint for testing
 */
exports.healthCheck = functions.https.onRequest(async (req, res) => {
    return res.status(200).json({ 
        status: 'healthy',
        service: 'fhirReceiver',
        timestamp: new Date().toISOString()
    });
});