import { Request, Response } from 'express';
import { IdentityVerificationService } from '../services/identityVerificationService.js';

export async function getIdentityStatus(req: Request, res: Response): Promise<void> {
  const status = IdentityVerificationService.getStatus();
  res.status(200).json(status);
}

export async function initiateIdentityVerification(req: Request, res: Response): Promise<void> {
  try {
    const { documentType, documentNumber, consentGiven } = req.body;

    if (!documentNumber || !consentGiven) {
      res.status(400).json({
        configured: false,
        verified: false,
        message: 'Document number and user consent are required.',
      });
      return;
    }

    const result = await IdentityVerificationService.initiateVerification({
      documentType: documentType || 'AADHAAR',
      documentNumber,
      consentGiven,
    });

    res.status(200).json(result);
  } catch (err: any) {
    res.status(500).json({ configured: false, verified: false, message: err.message });
  }
}
