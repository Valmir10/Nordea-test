import { Request, Response, NextFunction } from 'express';
import { validatePersonnummer } from '../../core/services/validation.service';
import { querySpar } from '../../infrastructure/spar/spar.client';
import { parseSparResponse } from '../../infrastructure/spar/spar.parser';

export async function lookupPerson(
  req: Request<{ personnummer: string }>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const personnummer = req.params.personnummer;

    const validation = validatePersonnummer(personnummer);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const xml = await querySpar(validation.normalizedPnr!);
    const result = parseSparResponse(xml, validation.normalizedPnr!);

    if (!result.found) {
      res.status(404).json({ error: 'Person not found in SPAR' });
      return;
    }

    res.json(result.person);
  } catch (err) {
    next(err);
  }
}
