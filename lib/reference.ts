export type ReferenceCard = {
  title: string;
  note?: string;
  rows: { label: string; detail: string }[];
};

/** Short clinic cards. These are teaching summaries, not a protocol. */
export const REFERENCE: ReferenceCard[] = [
  {
    title: "Type of hearing loss",
    note: "Compare air conduction (AC) with bone conduction (BC). An air–bone gap larger than 10 dB is a conductive component.",
    rows: [
      { label: "Conductive", detail: "AC down, BC within normal limits, air–bone gap present." },
      { label: "Sensorineural", detail: "AC and BC both down, no significant air–bone gap." },
      { label: "Mixed", detail: "BC down, and AC is worse still, so an air–bone gap remains." },
    ],
  },
  {
    title: "Clark (1981) degrees",
    note: "Many BASLP courses teach this scale. The WHO grades use different cut-offs, so name the scale when you report a degree.",
    rows: [
      { label: "Normal", detail: "−10 to 15 dB HL" },
      { label: "Slight", detail: "16 to 25 dB HL" },
      { label: "Mild", detail: "26 to 40 dB HL" },
      { label: "Moderate", detail: "41 to 55 dB HL" },
      { label: "Moderately severe", detail: "56 to 70 dB HL" },
      { label: "Severe", detail: "71 to 90 dB HL" },
      { label: "Profound", detail: "91 dB HL and above" },
    ],
  },
  {
    title: "Jerger tympanogram types",
    note: "226 Hz probe tone in older children and adults. Under about 6 months, a 1000 Hz probe is preferred.",
    rows: [
      { label: "A", detail: "Normal peak pressure and height." },
      { label: "As", detail: "Normal pressure, shallow peak. Classic association: otosclerosis." },
      { label: "Ad", detail: "Normal pressure, very high peak. Think ossicular discontinuity." },
      { label: "B", detail: "Flat. Effusion, or a perforation if ear-canal volume is large." },
      { label: "C", detail: "Peak at negative pressure. Eustachian tube dysfunction." },
    ],
  },
  {
    title: "Audiogram symbols",
    rows: [
      { label: "Right ear", detail: "Red circle (O) for air conduction. Red < for unmasked bone conduction." },
      { label: "Left ear", detail: "Blue cross (X) for air conduction. Blue > for unmasked bone conduction." },
      { label: "Masked", detail: "Right bone is a red triangle. Left bone is a blue square. Masked air uses the usual symbols with the masker recorded." },
      { label: "No response", detail: "A downward arrow on the symbol. Write the limit of the audiometer." },
    ],
  },
  {
    title: "Tuning fork, 512 Hz",
    rows: [
      { label: "Rinne positive", detail: "Air louder than bone. Normal, or a sensorineural loss." },
      { label: "Rinne negative", detail: "Bone louder than air. A conductive component on that ear." },
      { label: "Weber to one ear", detail: "Towards a conductive loss, or away from a sensorineural loss." },
    ],
  },
  {
    title: "When masking usually matters",
    note: "Rules of thumb for teaching. Follow the method you were taught in clinic, and record that you masked.",
    rows: [
      { label: "Air, headphones", detail: "Cross-hearing becomes likely when the test-ear AC is about 40 dB worse than the other ear’s bone conduction." },
      { label: "Air, inserts", detail: "Interaural attenuation is larger, often taken as about 60 dB." },
      { label: "Bone", detail: "Interaural attenuation is about 0 dB, so mask whenever there is an air–bone gap." },
    ],
  },
  {
    title: "Behavioural tests by age",
    rows: [
      { label: "Under 6 months", detail: "Behavioural observation is not a reliable threshold. Prefer ABR and other objective tests." },
      { label: "About 6–24 months", detail: "Visual reinforcement audiometry." },
      { label: "About 2.5–5 years", detail: "Conditioned play audiometry." },
      { label: "School age", detail: "Conventional audiometry, still with a second tester when the child needs it." },
    ],
  },
  {
    title: "Newborn hearing",
    note: "Joint Committee on Infant Hearing. Some programmes now aim earlier than 1–3–6.",
    rows: [
      { label: "1 month", detail: "Screening complete." },
      { label: "3 months", detail: "Diagnosis complete for babies who refer." },
      { label: "6 months", detail: "Intervention started." },
      { label: "NICU", detail: "Babies in the NICU more than 5 days need ABR screening, so auditory neuropathy is not missed by OAE alone." },
    ],
  },
  {
    title: "Hearing-aid words",
    rows: [
      { label: "Gain", detail: "Output minus input, in dB." },
      { label: "Kneepoint", detail: "The input level where compression begins." },
      { label: "Compression ratio 3:1", detail: "Above the kneepoint, 3 dB more input becomes 1 dB more output." },
      { label: "RECD", detail: "Real-ear to coupler difference. Larger in infants, because the canal is small." },
      { label: "Remote microphone", detail: "The strongest classroom way to improve the signal-to-noise ratio." },
    ],
  },
  {
    title: "India: names you will be asked",
    rows: [
      { label: "RCI", detail: "Rehabilitation Council of India. Audiologists and speech-language pathologists register here to practise." },
      { label: "NPPCD", detail: "National Programme for Prevention and Control of Deafness." },
      { label: "ISL", detail: "Indian Sign Language. It is not American Sign Language." },
      { label: "Noise", detail: "A noise notch is usually deepest around 4 kHz. NIOSH uses 85 dBA and a 3 dB exchange rate." },
    ],
  },
];
