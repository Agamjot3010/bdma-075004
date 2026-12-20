# StayWise | Hotel booking cancellations

[Download the complete project](StayWise_Final_Deliverables.zip) · [Seven-page report](StayWise_Project_Report.pdf) · [Slides](StayWise_Updated.pdf) · [PowerPoint](StayWise_Updated.pptx) · [Verification](reconciliation.csv)

We analysed 119,390 reservations at two hotels in Portugal from July 2015 through August 2017. Of 16,419 City Hotel agency bookings made at least 181 days ahead, 10,681 cancelled (65.05%). We recommend a controlled test of reminders 30 and 7 days before arrival. A two-percentage-point reduction would correspond to about 328 fewer cancellations at the historical volume.

## MongoDB Charts dashboards

| Question | Owner |
|---|---|
| [Where should hotels focus cancellation prevention?](PS7_Overview.pdf) | Whole group |
| [Which bookings need reconfirmation?](PS1_Reconfirmation.pdf) | Agamjot Singh |
| [When should hotels test new room rates?](PS2_Pricing.pdf) | Daksh |
| [Which guests should receive tailored offers?](PS3_Offers.pdf) | Bhavya |
| [Which booking channels deserve sales attention?](PS4_Channels.pdf) | Shreya |
| [When should hotels add front desk staff?](PS5_Staffing.pdf) | Vedansh |
| [Which room changes should hotels investigate?](PS6_Rooms.pdf) | Ayush |

## Reproduce the analysis

Extract the ZIP and open StayWise/README.md for import commands, individual queries, expected results and verification steps. The archive contains the original and cleaned datasets, MongoDB import file, 21 analyses, 28 chart pipelines, seven checks, saved outputs, report, dashboards and presentation materials. Run [Run_Core.js](Run_Core.js) in mongosh after importing the data. The [dashboard index](Dashboard_Index.csv) maps each question to its query and Atlas link.

The saved results were checked against the [Hotel Booking Demand dataset](https://www.kaggle.com/datasets/jessemostipak/hotel-booking-demand). Cancellation rates exclude no-shows from the numerator. Historical associations cannot establish the effect of reminders.
