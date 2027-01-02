import {
  createEnquiry,
  DuplicateEnquiryError,
  EnquiryValidationError,
} from '../services/enquiryService.js';

export async function submitEnquiry(req, res) {
  try {
    const result = await createEnquiry({
      payload: req.body,
      notificationService: req.app.locals.enquiryNotificationService,
      duplicateWindowMinutes: req.app.locals.enquiryConfig?.duplicateWindowMinutes ?? 10,
    });

    res.status(201).json({
      data: {
        id: result.id,
        message: result.message,
        submittedAt: result.submittedAt,
      },
      meta: {},
    });
  } catch (error) {
    if (error instanceof EnquiryValidationError) {
      res.status(400).json({
        error: {
          message: 'Please check the form and try again.',
          fieldErrors: error.fieldErrors,
        },
      });
      return;
    }

    if (error instanceof DuplicateEnquiryError) {
      res.status(409).json({
        error: {
          message:
            'This enquiry appears to have been submitted recently. If this was not you, please try again in a few minutes.',
        },
      });
      return;
    }

    console.error('[enquiries] Enquiry could not be saved.');
    res.status(500).json({
      error: { message: 'Unable to submit enquiry. Please try again.' },
    });
  }
}
