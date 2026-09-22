// OpenX Smartboard — feature half. Loaded after app.js core initialization.
const __OPENX_SCOPE = globalThis.__OPENX_SCOPE;
if (!__OPENX_SCOPE) throw new Error('[OpenX] Core scope bridge is missing.');

// --- PREMIUM SIMULATIONS INTEGRATION ---
// ============================================================================

// -----------------------------------------
// 1. PhET (2D) Data
// -----------------------------------------
const phetData = {
  physics: {
    title: "Physics",
    chapters: {
      "Motion": [
        { name: "Buoyancy: Basics", url: "https://phet.colorado.edu/sims/html/buoyancy-basics/latest/buoyancy-basics_en.html" },
        { name: "Buoyancy", url: "https://phet.colorado.edu/sims/html/buoyancy/latest/buoyancy_en.html" },
        { name: "Projectile Data Lab", url: "https://phet.colorado.edu/sims/html/projectile-data-lab/latest/projectile-data-lab_en.html" },
        { name: "Kepler's Laws", url: "https://phet.colorado.edu/sims/html/keplers-laws/latest/keplers-laws_en.html" },
        { name: "My Solar System", url: "https://phet.colorado.edu/sims/html/my-solar-system/latest/my-solar-system_en.html" },
        { name: "Calculus Grapher", url: "https://phet.colorado.edu/sims/html/calculus-grapher/latest/calculus-grapher_en.html" },
        { name: "Normal Modes", url: "https://phet.colorado.edu/sims/html/normal-modes/latest/normal-modes_en.html" },
        { name: "Collision Lab", url: "https://phet.colorado.edu/sims/html/collision-lab/latest/collision-lab_en.html" },
        { name: "Energy Skate Park", url: "https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_en.html" },
        { name: "Vector Addition", url: "https://phet.colorado.edu/sims/html/vector-addition/latest/vector-addition_en.html" },
        { name: "Gravity Force Lab: Basics", url: "https://phet.colorado.edu/sims/html/gravity-force-lab-basics/latest/gravity-force-lab-basics_en.html" },
        { name: "Masses and Springs: Basics", url: "https://phet.colorado.edu/sims/html/masses-and-springs-basics/latest/masses-and-springs-basics_en.html" },
        { name: "Masses and Springs", url: "https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_en.html" },
        { name: "Pendulum Lab", url: "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_en.html" },
        { name: "Projectile Motion", url: "https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_en.html" },
        { name: "Gravity and Orbits", url: "https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_en.html" },
        { name: "Hooke's Law", url: "https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_en.html" },
        { name: "Energy Skate Park: Basics", url: "https://phet.colorado.edu/sims/html/energy-skate-park-basics/latest/energy-skate-park-basics_en.html" },
        { name: "Balancing Act", url: "https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_en.html" },
        { name: "Friction", url: "https://phet.colorado.edu/sims/html/friction/latest/friction_en.html" },
        { name: "Forces and Motion: Basics", url: "https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_en.html" },
        { name: "Gravity Force Lab", url: "https://phet.colorado.edu/sims/html/gravity-force-lab/latest/gravity-force-lab_en.html" }
      ],
      "Sound & Waves": [
        { name: "Sound Waves", url: "https://phet.colorado.edu/sims/html/sound-waves/latest/sound-waves_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Waves Intro", url: "https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" },
        { name: "Wave Interference", url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" }
      ],
      "Work, Energy & Power": [
        { name: "Generator", url: "https://phet.colorado.edu/sims/html/generator/latest/generator_en.html" },
        { name: "Faraday's Electromagnetic Lab", url: "https://phet.colorado.edu/sims/html/faradays-electromagnetic-lab/latest/faradays-electromagnetic-lab_en.html" },
        { name: "Energy Skate Park", url: "https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Energy Forms and Changes", url: "https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_en.html" },
        { name: "Masses and Springs", url: "https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_en.html" },
        { name: "Pendulum Lab", url: "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_en.html" },
        { name: "Hooke's Law", url: "https://phet.colorado.edu/sims/html/hookes-law/latest/hookes-law_en.html" },
        { name: "Energy Skate Park: Basics", url: "https://phet.colorado.edu/sims/html/energy-skate-park-basics/latest/energy-skate-park-basics_en.html" }
      ],
      "Heat & Thermo": [
        { name: "Diffusion", url: "https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_en.html" },
        { name: "Gases Intro", url: "https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Energy Forms and Changes", url: "https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_en.html" },
        { name: "States of Matter: Basics", url: "https://phet.colorado.edu/sims/html/states-of-matter-basics/latest/states-of-matter-basics_en.html" },
        { name: "States of Matter", url: "https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_en.html" },
        { name: "Plinko Probability", url: "https://phet.colorado.edu/sims/html/plinko-probability/latest/plinko-probability_en.html" },
        { name: "Atomic Interactions", url: "https://phet.colorado.edu/sims/html/atomic-interactions/latest/atomic-interactions_en.html" },
        { name: "Friction", url: "https://phet.colorado.edu/sims/html/friction/latest/friction_en.html" }
      ],
      "Quantum Phenomena": [
        { name: "Quantum Measurement", url: "https://phet.colorado.edu/sims/html/quantum-measurement/latest/quantum-measurement_en.html" },
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" },
        { name: "Rutherford Scattering", url: "https://phet.colorado.edu/sims/html/rutherford-scattering/latest/rutherford-scattering_en.html" }
      ],
      "Light & Radiation": [
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Geometric Optics: Basics", url: "https://phet.colorado.edu/sims/html/geometric-optics-basics/latest/geometric-optics-basics_en.html" },
        { name: "Geometric Optics", url: "https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Waves Intro", url: "https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" },
        { name: "Wave Interference", url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_en.html" },
        { name: "Bending Light", url: "https://phet.colorado.edu/sims/html/molecules-and-light/latest/molecules-and-light_en.html" },
        { name: "Color Vision", url: "https://phet.colorado.edu/sims/html/color-vision/latest/color-vision_en.html" }
      ],
      "Electricity, Magnets & Circuits": [
        { name: "Generator", url: "https://phet.colorado.edu/sims/html/generator/latest/generator_en.html" },
        { name: "Magnets and Electromagnets", url: "https://phet.colorado.edu/sims/html/magnets-and-electromagnets/latest/magnets-and-electromagnets_en.html" },
        { name: "Magnet and Compass", url: "https://phet.colorado.edu/sims/html/magnet-and-compass/latest/magnet-and-compass_en.html" },
        { name: "Faraday's Electromagnetic Lab", url: "https://phet.colorado.edu/sims/html/faradays-electromagnetic-lab/latest/faradays-electromagnetic-lab_en.html" },
        { name: "Circuit Construction Kit: AC", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-ac/latest/circuit-construction-kit-ac_en.html" },
        { name: "Circuit Construction Kit: AC - Virtual Lab", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-ac-virtual-lab/latest/circuit-construction-kit-ac-virtual-lab_en.html" },
        { name: "Coulomb's Law", url: "https://phet.colorado.edu/sims/html/coulombs-law/latest/coulombs-law_en.html" },
        { name: "Capacitor Lab: Basics", url: "https://phet.colorado.edu/sims/html/capacitor-lab-basics/latest/capacitor-lab-basics_en.html" },
        { name: "Circuit Construction Kit: DC - Virtual Lab", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_en.html" },
        { name: "Circuit Construction Kit: DC", url: "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_en.html" },
        { name: "Charges and Fields", url: "https://phet.colorado.edu/sims/html/charges-and-fields/latest/charges-and-fields_en.html" },
        { name: "Faraday's Law", url: "https://phet.colorado.edu/sims/html/faradays-law/latest/faradays-law_en.html" },
        { name: "John Travoltage", url: "https://phet.colorado.edu/sims/html/john-travoltage/latest/john-travoltage_en.html" },
        { name: "Balloons and Static Electricity", url: "https://phet.colorado.edu/sims/html/balloons-and-static-electricity/latest/balloons-and-static-electricity_en.html" },
        { name: "Ohm's Law", url: "https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_en.html" },
        { name: "Resistance in a Wire", url: "https://phet.colorado.edu/sims/html/resistance-in-a-wire/latest/resistance-in-a-wire_en.html" }
      ]
    }
  },
  biology: {
    title: "Biology",
    chapters: {
      "General Biology": [
        { name: "Membrane Transport", url: "https://phet.colorado.edu/sims/html/membrane-transport/latest/membrane-transport_en.html" },
        { name: "Density", url: "https://phet.colorado.edu/sims/html/density/latest/density_en.html" },
        { name: "Natural Selection", url: "https://phet.colorado.edu/sims/html/natural-selection/latest/natural-selection_en.html" },
        { name: "Gene Expression Essentials", url: "https://phet.colorado.edu/sims/html/gene-expression-essentials/latest/gene-expression-essentials_en.html" },
        { name: "Molecule Polarity", url: "https://phet.colorado.edu/sims/html/molecule-polarity/latest/molecule-polarity_en.html" },
        { name: "Neuron", url: "https://phet.colorado.edu/sims/html/neuron/latest/neuron_en.html" },
        { name: "Color Vision", url: "https://phet.colorado.edu/sims/html/color-vision/latest/color-vision_en.html" },
        { name: "pH Scale", url: "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html" }
      ]
    }
  },
  chemistry: {
    title: "Chemistry",
    chapters: {
      "General Chemistry": [
        { name: "Membrane Transport", url: "https://phet.colorado.edu/sims/html/membrane-transport/latest/membrane-transport_en.html" },
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Density", url: "https://phet.colorado.edu/sims/html/density/latest/density_en.html" },
        { name: "Build a Molecule", url: "https://phet.colorado.edu/sims/html/build-a-molecule/latest/build-a-molecule_en.html" },
        { name: "Diffusion", url: "https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_en.html" },
        { name: "Gases Intro", url: "https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Energy Forms and Changes", url: "https://phet.colorado.edu/sims/html/energy-forms-and-changes/latest/energy-forms-and-changes_en.html" },
        { name: "Coulomb's Law", url: "https://phet.colorado.edu/sims/html/coulombs-law/latest/coulombs-law_en.html" },
        { name: "Molecule Polarity", url: "https://phet.colorado.edu/sims/html/molecule-polarity/latest/molecule-polarity_en.html" },
        { name: "States of Matter: Basics", url: "https://phet.colorado.edu/sims/html/states-of-matter-basics/latest/states-of-matter-basics_en.html" },
        { name: "States of Matter", url: "https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_en.html" },
        { name: "Atomic Interactions", url: "https://phet.colorado.edu/sims/html/atomic-interactions/latest/atomic-interactions_en.html" },
        { name: "Rutherford Scattering", url: "https://phet.colorado.edu/sims/html/rutherford-scattering/latest/rutherford-scattering_en.html" },
        { name: "Isotopes and Atomic Mass", url: "https://phet.colorado.edu/sims/html/isotopes-and-atomic-mass/latest/isotopes-and-atomic-mass_en.html" },
        { name: "Molecules and Light", url: "https://phet.colorado.edu/sims/html/molecules-and-light/latest/molecules-and-light_en.html" },
        { name: "Molecule Shapes", url: "https://phet.colorado.edu/sims/html/molecule-shapes/latest/molecule-shapes_en.html" },
        { name: "Molecule Shapes: Basics", url: "https://phet.colorado.edu/sims/html/molecule-shapes-basics/latest/molecule-shapes-basics_en.html" },
        { name: "Reactants, Products and Leftovers", url: "https://phet.colorado.edu/sims/html/reactants-products-and-leftovers/latest/reactants-products-and-leftovers_en.html" },
        { name: "pH Scale: Basics", url: "https://phet.colorado.edu/sims/html/ph-scale-basics/latest/ph-scale-basics_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" },
        { name: "pH Scale", url: "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html" },
        { name: "Balancing Chemical Equations", url: "https://phet.colorado.edu/sims/html/balancing-chemical-equations/latest/balancing-chemical-equations_en.html" },
        { name: "Acid-Base Solutions", url: "https://phet.colorado.edu/sims/html/acid-base-solutions/latest/acid-base-solutions_en.html" },
        { name: "Concentration", url: "https://phet.colorado.edu/sims/html/concentration/latest/concentration_en.html" },
        { name: "Balloons and Static Electricity", url: "https://phet.colorado.edu/sims/html/balloons-and-static-electricity/latest/balloons-and-static-electricity_en.html" },
        { name: "Beer's Law Lab", url: "https://phet.colorado.edu/sims/html/beers-law-lab/latest/beers-law-lab_en.html" },
        { name: "Molarity", url: "https://phet.colorado.edu/sims/html/molarity/latest/molarity_en.html" },
        { name: "Build an Atom", url: "https://phet.colorado.edu/sims/html/build-an-atom/latest/build-an-atom_en.html" }
      ],
      "Quantum Chemistry": [
        { name: "Quantum Coin Toss", url: "https://phet.colorado.edu/sims/html/quantum-coin-toss/latest/quantum-coin-toss_en.html" },
        { name: "Quantum Measurement", url: "https://phet.colorado.edu/sims/html/quantum-measurement/latest/quantum-measurement_en.html" },
        { name: "Models of the Hydrogen Atom", url: "https://phet.colorado.edu/sims/html/models-of-the-hydrogen-atom/latest/models-of-the-hydrogen-atom_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" }
      ]
    }
  },
  math: {
    title: "Math & Statistics",
    chapters: {
      "Math Concepts": [
        { name: "Number Pairs", url: "https://phet.colorado.edu/sims/html/number-pairs/latest/number-pairs_en.html" },
        { name: "Mean: Share and Balance", url: "https://phet.colorado.edu/sims/html/mean-share-and-balance/latest/mean-share-and-balance_en.html" },
        { name: "Center and Variability", url: "https://phet.colorado.edu/sims/html/center-and-variability/latest/center-and-variability_en.html" },
        { name: "Quadrilateral", url: "https://phet.colorado.edu/sims/html/quadrilateral/latest/quadrilateral_en.html" },
        { name: "Calculus Grapher", url: "https://phet.colorado.edu/sims/html/calculus-grapher/latest/calculus-grapher_en.html" },
        { name: "Number Compare", url: "https://phet.colorado.edu/sims/html/number-compare/latest/number-compare_en.html" },
        { name: "Number Play", url: "https://phet.colorado.edu/sims/html/number-play/latest/number-play_en.html" },
        { name: "Number Line: Distance", url: "https://phet.colorado.edu/sims/html/number-line-distance/latest/number-line-distance_en.html" },
        { name: "Ratio and Proportion", url: "https://phet.colorado.edu/sims/html/ratio-and-proportion/latest/ratio-and-proportion_en.html" },
        { name: "Number Line: Operations", url: "https://phet.colorado.edu/sims/html/number-line-operations/latest/number-line-operations_en.html" },
        { name: "Number Line: Integers", url: "https://phet.colorado.edu/sims/html/number-line-integers/latest/number-line-integers_en.html" },
        { name: "Vector Addition: Equations", url: "https://phet.colorado.edu/sims/html/vector-addition-equations/latest/vector-addition-equations_en.html" },
        { name: "Vector Addition", url: "https://phet.colorado.edu/sims/html/vector-addition/latest/vector-addition_en.html" },
        { name: "Fractions: Mixed Numbers", url: "https://phet.colorado.edu/sims/html/fractions-mixed-numbers/latest/fractions-mixed-numbers_en.html" },
        { name: "Fractions: Intro", url: "https://phet.colorado.edu/sims/html/fractions-intro/latest/fractions-intro_en.html" },
        { name: "Build a Fraction", url: "https://phet.colorado.edu/sims/html/build-a-fraction/latest/build-a-fraction_en.html" },
        { name: "Fractions: Equality", url: "https://phet.colorado.edu/sims/html/fractions-equality/latest/fractions-equality_en.html" },
        { name: "Graphing Quadratics", url: "https://phet.colorado.edu/sims/html/graphing-quadratics/latest/graphing-quadratics_en.html" },
        { name: "Equality Explorer: Two Variables", url: "https://phet.colorado.edu/sims/html/equality-explorer-two-variables/latest/equality-explorer-two-variables_en.html" },
        { name: "Equality Explorer: Basics", url: "https://phet.colorado.edu/sims/html/equality-explorer-basics/latest/equality-explorer-basics_en.html" },
        { name: "Equality Explorer", url: "https://phet.colorado.edu/sims/html/equality-explorer/latest/equality-explorer_en.html" },
        { name: "Area Model Algebra", url: "https://phet.colorado.edu/sims/html/area-model-algebra/latest/area-model-algebra_en.html" },
        { name: "Area Model Decimals", url: "https://phet.colorado.edu/sims/html/area-model-decimals/latest/area-model-decimals_en.html" },
        { name: "Area Model Multiplication", url: "https://phet.colorado.edu/sims/html/area-model-multiplication/latest/area-model-multiplication_en.html" },
        { name: "Area Model Introduction", url: "https://phet.colorado.edu/sims/html/area-model-introduction/latest/area-model-introduction_en.html" },
        { name: "Expression Exchange", url: "https://phet.colorado.edu/sims/html/expression-exchange/latest/expression-exchange_en.html" },
        { name: "Graphing Slope-Intercept", url: "https://phet.colorado.edu/sims/html/graphing-slope-intercept/latest/graphing-slope-intercept_en.html" },
        { name: "Function Builder: Basics", url: "https://phet.colorado.edu/sims/html/function-builder-basics/latest/function-builder-basics_en.html" },
        { name: "Proportion Playground", url: "https://phet.colorado.edu/sims/html/proportion-playground/latest/proportion-playground_en.html" },
        { name: "Unit Rates", url: "https://phet.colorado.edu/sims/html/unit-rates/latest/unit-rates_en.html" },
        { name: "Make a Ten", url: "https://phet.colorado.edu/sims/html/make-a-ten/latest/make-a-ten_en.html" },
        { name: "Plinko Probability", url: "https://phet.colorado.edu/sims/html/plinko-probability/latest/plinko-probability_en.html" },
        { name: "Function Builder", url: "https://phet.colorado.edu/sims/html/function-builder/latest/function-builder_en.html" },
        { name: "Trig Tour", url: "https://phet.colorado.edu/sims/html/trig-tour/latest/trig-tour_en.html" },
        { name: "Arithmetic", url: "https://phet.colorado.edu/sims/html/arithmetic/latest/arithmetic_en.html" },
        { name: "Least-Squares Regression", url: "https://phet.colorado.edu/sims/html/least-squares-regression/latest/least-squares-regression_en.html" },
        { name: "Area Builder", url: "https://phet.colorado.edu/sims/html/area-builder/latest/area-builder_en.html" },
        { name: "Graphing Lines", url: "https://phet.colorado.edu/sims/html/graphing-lines/latest/graphing-lines_en.html" },
        { name: "Fraction Matcher", url: "https://phet.colorado.edu/sims/html/fraction-matcher/latest/fraction-matcher_en.html" }
      ],
      "Math Applications": [
        { name: "Projectile Sampling Distributions", url: "https://phet.colorado.edu/sims/html/projectile-sampling-distributions/latest/projectile-sampling-distributions_en.html" },
        { name: "Projectile Data Lab", url: "https://phet.colorado.edu/sims/html/projectile-data-lab/latest/projectile-data-lab_en.html" },
        { name: "Kepler's Laws", url: "https://phet.colorado.edu/sims/html/keplers-laws/latest/keplers-laws_en.html" },
        { name: "Fourier: Making Waves", url: "https://phet.colorado.edu/sims/html/fourier-making-waves/latest/fourier-making-waves_en.html" },
        { name: "Curve Fitting", url: "https://phet.colorado.edu/sims/html/curve-fitting/latest/curve-fitting_en.html" },
        { name: "Masses and Springs", url: "https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_en.html" },
        { name: "Pendulum Lab", url: "https://phet.colorado.edu/sims/html/pendulum-lab/latest/pendulum-lab_en.html" },
        { name: "Projectile Motion", url: "https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" },
        { name: "Balancing Act", url: "https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_en.html" },
        { name: "Ohm's Law", url: "https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_en.html" },
        { name: "Resistance in a Wire", url: "https://phet.colorado.edu/sims/html/resistance-in-a-wire/latest/resistance-in-a-wire_en.html" }
      ]
    }
  },
  earth: {
    title: "Earth & Space",
    chapters: {
      "Earth & Space": [
        { name: "Magnet and Compass", url: "https://phet.colorado.edu/sims/html/magnet-and-compass/latest/magnet-and-compass_en.html" },
        { name: "Kepler's Laws", url: "https://phet.colorado.edu/sims/html/keplers-laws/latest/keplers-laws_en.html" },
        { name: "My Solar System", url: "https://phet.colorado.edu/sims/html/my-solar-system/latest/my-solar-system_en.html" },
        { name: "Greenhouse Effect", url: "https://phet.colorado.edu/sims/html/greenhouse-effect/latest/greenhouse-effect_en.html" },
        { name: "Density", url: "https://phet.colorado.edu/sims/html/density/latest/density_en.html" },
        { name: "Gravity Force Lab: Basics", url: "https://phet.colorado.edu/sims/html/gravity-force-lab-basics/latest/gravity-force-lab-basics_en.html" },
        { name: "Waves Intro", url: "https://phet.colorado.edu/sims/html/waves-intro/latest/waves-intro_en.html" },
        { name: "Diffusion", url: "https://phet.colorado.edu/sims/html/diffusion/latest/diffusion_en.html" },
        { name: "Gases Intro", url: "https://phet.colorado.edu/sims/html/gases-intro/latest/gases-intro_en.html" },
        { name: "Gas Properties", url: "https://phet.colorado.edu/sims/html/gas-properties/latest/gas-properties_en.html" },
        { name: "Blackbody Spectrum", url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html" },
        { name: "Wave Interference", url: "https://phet.colorado.edu/sims/html/wave-interference/latest/wave-interference_en.html" },
        { name: "Gravity and Orbits", url: "https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_en.html" },
        { name: "Molecules and Light", url: "https://phet.colorado.edu/sims/html/molecules-and-light/latest/molecules-and-light_en.html" },
        { name: "Wave on a String", url: "https://phet.colorado.edu/sims/html/wave-on-a-string/latest/wave-on-a-string_en.html" },
        { name: "pH Scale", url: "https://phet.colorado.edu/sims/html/ph-scale/latest/ph-scale_en.html" },
        { name: "Under Pressure", url: "https://phet.colorado.edu/sims/html/under-pressure/latest/under-pressure_en.html" },
        { name: "Gravity Force Lab", url: "https://phet.colorado.edu/sims/html/gravity-force-lab/latest/gravity-force-lab_en.html" },
        { name: "Balloons and Static Electricity", url: "https://phet.colorado.edu/sims/html/balloons-and-static-electricity/latest/balloons-and-static-electricity_en.html" }
      ]
    }
  }
};


// -----------------------------------------
// 2. Free Video Content Data
// -----------------------------------------
const videoData = {
  biology: {
    title: "Biology",
    chapters: {
      "Free Video Content": [
        { name: "CELL: The Building Block of Life", url: "https://www.youtube.com/embed/IkYy7SFXOpg" },
        { name: "Tissues", url: "https://www.youtube.com/embed/fD6eqAlUxY8" },
        { name: "Animal Tissues", url: "https://www.youtube.com/embed/iaWpXFWSDWA" },
        { name: "Plant Tissues", url: "https://www.youtube.com/embed/2ZTYOF5EwQs" },
        { name: "Life Process", url: "https://www.youtube.com/embed/e0KhpV6V9YY" },
        { name: "Control and Co-ordination", url: "https://www.youtube.com/embed/Y7vcE2eaeeg" },
        { name: "Breathing and Respiration", url: "https://www.youtube.com/embed/HCbpd8WbyLA" },
        { name: "Autotrophic Nutrition in Plants", url: "https://www.youtube.com/embed/A4tqiGHUWyc" },
        { name: "Human Respiratory System", url: "https://www.youtube.com/embed/TSAqtzgjl-Q" },
        { name: "Variegated Leaf Experiment", url: "https://www.youtube.com/embed/-Z7Daq7JuK4" },
        { name: "Nutrition in Plants", url: "https://www.youtube.com/embed/P0I3FJoYDO0" },
        { name: "How Do Neurons Works?", url: "https://www.youtube.com/embed/qB2kXsF68uw" },
        { name: "Respiration", url: "https://www.youtube.com/embed/L85bKEsUv3g" },
        { name: "Nutrition in Human", url: "https://www.youtube.com/embed/yE3GlzspUJk" },
        { name: "Blood and Blood Vessels", url: "https://www.youtube.com/embed/E-YOyz0bejM" },
        { name: "Improvement in Food Resources", url: "https://www.youtube.com/embed/tY9EyoPFs5o" },
        { name: "Heredity and Evolution", url: "https://www.youtube.com/embed/as157ZmxHzM" },
        { name: "Transportation", url: "https://www.youtube.com/embed/LVVbKoN8Duo" },
        { name: "Excretion", url: "https://www.youtube.com/embed/KRiG2FrNYw8" },
        { name: "Reproduction", url: "https://www.youtube.com/embed/f2PUMb2ngxE" },
        { name: "Asexual Reproduction", url: "https://www.youtube.com/embed/68fVEQcftTw" },
        { name: "Sexual Reproduction in Plants", url: "https://www.youtube.com/embed/PtP_5k0tB_M" }
      ]
    }
  },
  physics: {
    title: "Physics",
    chapters: {
      "Free Video Content": [
        { name: "Current Electricity", url: "https://www.youtube.com/embed/AlDeY2m3RPM" },
        { name: "Refraction of Light", url: "https://www.youtube.com/embed/6qdkpXoqugw" },
        { name: "Work, Energy and Power", url: "https://www.youtube.com/embed/KtHqOtCVAvc" },
        { name: "Motion in a Plane", url: "https://www.youtube.com/embed/layV0wd-6sE" },
        { name: "Light - Reflection and Refraction", url: "https://www.youtube.com/embed/--tPQ4iui1c" },
        { name: "Law of Motion", url: "https://www.youtube.com/embed/aBEhb3LEYf4" },
        { name: "Gravitation", url: "https://www.youtube.com/embed/jW2_H6-_72A" },
        { name: "Moving Charges and Magnetism", url: "https://www.youtube.com/embed/zZLix447wrU" },
        { name: "Motion in a Straight Line", url: "https://www.youtube.com/embed/eqZy-ielD1U" },
        { name: "Biot-Savart Law", url: "https://www.youtube.com/embed/UIk-h_u3uac" },
        { name: "Wave Optics", url: "https://www.youtube.com/embed/X_NMkbbb974" },
        { name: "Electric Charges and Fields", url: "https://www.youtube.com/embed/eCZ5IDudt44" },
        { name: "Semiconductor Electronics", url: "https://www.youtube.com/embed/92vPQGYBOkA" },
        { name: "Gauss's Law", url: "https://www.youtube.com/embed/V17N4ywkYn4" },
        { name: "Mechanical Properties of Fluids", url: "https://www.youtube.com/embed/7JMM54STTno" },
        { name: "Ray Optics and Optical Instruments", url: "https://www.youtube.com/embed/1R5vH6KIpIk" },
        { name: "Projectile Motion", url: "https://www.youtube.com/embed/o_TTvaGzTT0" },
        { name: "Ohm's Law", url: "https://www.youtube.com/embed/SrFcg_VvNUY" },
        { name: "P-N Junction Diode", url: "https://www.youtube.com/embed/qu9reCzzrco" },
        { name: "Works and Energy", url: "https://www.youtube.com/embed/WliahhFAL8g" },
        { name: "Diffraction of Light", url: "https://www.youtube.com/embed/XMC0Cd_TK3U" },
        { name: "Dispersion of White Light", url: "https://www.youtube.com/embed/QU-iPSnAjc8" }
      ]
    }
  },
  chemistry: {
    title: "Chemistry",
    chapters: {
      "Free Video Content": [
        { name: "Solutions", url: "https://www.youtube.com/embed/VFjUOO7ngCE" },
        { name: "General Chemistry", url: "https://www.youtube.com/embed/5iTOphGnCtg" },
        { name: "Electro Chemistry", url: "https://www.youtube.com/embed/p8W1bJs6Gaw" },
        { name: "Chemical Reaction and Equations", url: "https://www.youtube.com/embed/AEyJ0MpddzQ" },
        { name: "Chemical Kinetics", url: "https://www.youtube.com/embed/x9x53P8iP_g" },
        { name: "D and F Block Elements", url: "https://www.youtube.com/embed/hRRdT6WURpM" },
        { name: "Atom and Nuclei", url: "https://www.youtube.com/embed/dArdQoh84Cw" },
        { name: "Periodic Classification of Elements", url: "https://www.youtube.com/embed/OQ0L7aaIdac" },
        { name: "Rate of Reaction", url: "https://www.youtube.com/embed/5M4WRT8j4QE" },
        { name: "Osmosis and Osmotic Pressure", url: "https://www.youtube.com/embed/_80RXj38_EQ" },
        { name: "Haloalkanes and Haloarenes", url: "https://www.youtube.com/embed/-uXGT0qUArg" },
        { name: "Acid, Base and Salts", url: "https://www.youtube.com/embed/7lOLYCMl5cQ" },
        { name: "Structure of Atom", url: "https://www.youtube.com/embed/UJ3BMz48lEE" }
      ]
    }
  }
};


// -----------------------------------------
// 3. e-Book Library Data
// -----------------------------------------
const eBooksData = {
  maharashtra: {
    title: "Maharashtra State Board",
    chapters: {
      "Classes 1 to 12": [
        { name: "Class 1 to 12 Books", url: "https://books.ebalbharati.in/ebook.aspx" }
      ]
    }
  },
  ncert: {
    title: "NCERT",
    chapters: {
      "All Classes": [
        { name: "NCERT Textbooks ↗", url: "https://www.ncert.nic.in/textbook.php", external: true }
      ]
    }
  }
};


// -----------------------------------------
// UI logic & App State variables
// -----------------------------------------
let currentMode = '3d'; // Default active tab is '3d'
let viewerAPI = null;   // Sketchfab Viewer API instance

// ============================================================================
// --- SIMULATIONS MODAL OPEN / CLOSE HANDLERS ---
// ============================================================================
const btnOpenSimulations = document.getElementById('btnOpenSimulations');
const simulationsModal = document.getElementById('simulationsModal');
const closeSimModalBtn = document.getElementById('closeSimModalBtn');

function openSimModal(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  // Close other open popovers and dropdowns
  if (typeof __OPENX_SCOPE.closePopovers === 'function') __OPENX_SCOPE.closePopovers();
  document.getElementById('moreDropdownMenu')?.classList.add('hidden');
  document.getElementById('mainMenuDropdown')?.classList.add('hidden');

  if (simulationsModal) {
    simulationsModal.classList.remove('hidden');
    // Ensure the active tab (3D Models by default) is loaded
    if (typeof switchMode === 'function') {
      switchMode(currentMode || '3d');
    }
  }
}

function closeSimModal(e) {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  if (simulationsModal) {
    simulationsModal.classList.add('hidden');
  }
  // Pause 3D animation if it is running
  if (typeof pauseAnimation === 'function') {
    pauseAnimation();
  }
}

// Open modal on click / touch
btnOpenSimulations?.addEventListener('click', openSimModal);

// Close modal when clicking the '×' button
closeSimModalBtn?.addEventListener('click', closeSimModal);

// Close modal when tapping the dark backdrop outside the window
simulationsModal?.addEventListener('click', (e) => {
  if (e.target === simulationsModal) {
    closeSimModal(e);
  }
});

// Expose globally as a fallback
window.openSimModal = openSimModal;
window.closeSimModal = closeSimModal;

document.addEventListener("DOMContentLoaded", () => {
  // Initialize the first tab explicitly upon load
  switchMode('3d');

  // Search input hit enter event listener
  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && currentMode === '3d') {
        performSketchfabSearch();
      }
    });
  }
});

// -----------------------------------------
// Core Functions
// -----------------------------------------

// Switch between content modes (3D Models, 2D PhET, Videos, e-Books)
window.switchMode = function(mode) {
  currentMode = mode;

  // Update UI Tab indicators safely
  const tabs = ['tab-3d', 'tab-phet', 'tab-videos', 'tab-ebooks'];
  tabs.forEach(tabId => {
    const el = document.getElementById(tabId);
    if(el) el.classList.toggle('active', tabId === `tab-${mode}`);
  });

  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const container = document.getElementById("simTree");

  if(searchInput) searchInput.value = "";

  if (mode === '3d') {
    if(searchInput) searchInput.placeholder = "Search 3D models (e.g. Heart)...";
    if(searchBtn) searchBtn.classList.remove('hidden');
    if(container) container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 24px; font-size: 0.9rem;">Type a query like <i>Human heart</i>, <i>Brain</i>, or <i>Skeleton</i> and press Search.</p>';
  } else {
    if(searchInput) searchInput.placeholder = "Search resources...";
    if(searchBtn) searchBtn.classList.add('hidden');
    renderTree();
  }
};

window.onSearchInput = function(event) {
  if (currentMode === '3d') {
    if (event.key === 'Enter') {
      performSketchfabSearch();
    }
  } else {
    filterSimulations();
  }
};

window.toggleSidebar = function() {
  const sidePanel = document.getElementById("sidePanel");
  if (sidePanel) {
    sidePanel.classList.toggle("closed");
  }
};

// Render static tree data for PhET, Videos, and eBooks
function renderTree() {
  const container = document.getElementById("simTree");
  if (!container) return;

  container.innerHTML = "";

  let activeData;
  if (currentMode === 'phet') activeData = phetData;
  else if (currentMode === 'videos') activeData = videoData;
  else if (currentMode === 'ebooks') activeData = eBooksData;
  else return;

  for (const [subjKey, subject] of Object.entries(activeData)) {
    const subjHeader = document.createElement("div");
    subjHeader.className = "subject-header";
    subjHeader.innerHTML = `<span>${subject.title}</span> <span class="material-symbols-outlined" style="font-size: 1.2rem;">⌄</span>`;

    const subjContent = document.createElement("div");
    subjContent.id = `subj-${subjKey}`;
    subjContent.classList.add("hidden");

    for (const [chapterName, sims] of Object.entries(subject.chapters)) {
      const chapTitle = document.createElement("div");
      chapTitle.className = "chapter-title";
      chapTitle.innerText = chapterName;
      subjContent.appendChild(chapTitle);

      if (sims.length === 0) {
        const emptyEl = document.createElement("div");
        emptyEl.className = "sim-item";
        emptyEl.innerText = "Coming Soon...";
        emptyEl.style.cursor = "default";
        emptyEl.style.opacity = "0.6";
        subjContent.appendChild(emptyEl);
      } else {
        sims.forEach(sim => {
          const simEl = document.createElement("div");
          simEl.className = "sim-item";
          simEl.innerText = sim.name;
          simEl.onclick = () => loadSimulation(sim.name, sim.url, sim.external);
          subjContent.appendChild(simEl);
        });
      }
    }

    // Dropdown expanding/collapsing logic
    subjHeader.onclick = () => {
      subjContent.classList.toggle("hidden");
      const icon = subjHeader.querySelector('.material-symbols-outlined');
      if (icon) {
        icon.innerText = subjContent.classList.contains("hidden") ? "⌄" : "^";
      }
    };

    container.appendChild(subjHeader);
    container.appendChild(subjContent);
  }
}


// -----------------------------------------
// 4. Sketchfab 3D Models Integration (API)
// -----------------------------------------
window.performSketchfabSearch = async function() {
  const searchInput = document.getElementById('searchInput');
  const container = document.getElementById("simTree");

  if (!searchInput || !container) return;

  const query = searchInput.value.trim();

  if (!query) {
    container.innerHTML = '<p style="text-align: center; color: var(--text-muted); padding: 24px; font-size: 0.9rem;">Please enter a search term (e.g., <i>Human heart</i>, <i>Brain</i>, <i>DNA</i>).</p>';
    return;
  }

  // Loader UI
  container.innerHTML = '<div style="text-align: center; color: var(--text-muted); padding: 20px;"><span class="material-symbols-outlined" style="animation: spin 2s linear infinite;">autorenew</span><br>Loading 3D models...</div>';

  try {
    const response = await fetch(`https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(query)}`);
    const data = await response.json();

    container.innerHTML = ''; // clear loading state

    if (!data.results || data.results.length === 0) {
      container.innerHTML = `<p style="text-align: center; color: var(--text-muted); padding: 20px;">No 3D models found for "${query}".</p>`;
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'sketchfab-grid';

    data.results.forEach(model => {
      // Pick best thumbnail image available from the API 
      const thumbUrl = model.thumbnails?.images?.find(img => img.width >= 200)?.url || model.thumbnails?.images?.[0]?.url || '';

      const card = document.createElement('div');
      card.className = 'sketchfab-card';
      card.title = model.name;
      card.onclick = () => loadSketchfabModel(model.name, model.uid);

      card.innerHTML = `
        <img src="${thumbUrl}" alt="${model.name}" loading="lazy">
        <h4>${model.name}</h4>
      `;
      grid.appendChild(card);
    });

    container.appendChild(grid);
  } catch (error) {
    console.error('Error fetching 3D models:', error);
    container.innerHTML = '<p style="text-align: center; color: #f87171; padding: 20px;">Failed to load models. Try again.</p>';
  }
}

window.loadSketchfabModel = function(name, uid) {
  const iframe = document.getElementById("phetIframe");
  const placeholder = document.getElementById("whiteboardPlaceholder");
  const titleSpan = document.getElementById("active-sim-title");
  const modelControls = document.getElementById("sketchfabControls");

  if (!iframe || !placeholder) return;

  placeholder.classList.add("hidden");
  iframe.classList.remove("hidden");
  if(titleSpan) titleSpan.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1rem; vertical-align: text-bottom; color: var(--primary);">view_in_ar</span> ${name}`;
  if(modelControls) modelControls.classList.remove("hidden");

  // Initialize Sketchfab Viewer API via their injected JS
  viewerAPI = null;
  const client = new Sketchfab('1.12.1', iframe);
  
  client.init(uid, {
    autostart: 1,
    ui_theme: 'dark',
    success: function onSuccess(api) {
      viewerAPI = api;
      api.start();
    },
    error: function onError() {
      console.error('Sketchfab API Error');
    }
  });
}

// 3D Play/Pause Controls
window.playAnimation = function() {
  if (viewerAPI) viewerAPI.play();
}

window.pauseAnimation = function() {
  if (viewerAPI) viewerAPI.pause();
}


// -----------------------------------------
// General Content loading and filtering 
// -----------------------------------------
window.loadSimulation = function(name, url, external = false) {
  if (external) {
    window.open(url, '_blank');
    return;
  }

  // Hide 3D playback controls if switching away from 3D models to standard iframe logic
  const modelControls = document.getElementById("sketchfabControls");
  if (modelControls) modelControls.classList.add("hidden");
  viewerAPI = null;

  const iframe = document.getElementById("phetIframe");
  const placeholder = document.getElementById("whiteboardPlaceholder");
  const titleSpan = document.getElementById("active-sim-title");

  if (iframe && placeholder) {
    iframe.src = url;
    iframe.classList.remove("hidden");
    placeholder.classList.add("hidden");
    
    let icon = "science";
    if(currentMode === "videos") icon = "smart_display";
    if(currentMode === "ebooks") icon = "menu_book";
    
    if (titleSpan) {
        titleSpan.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1rem; vertical-align: text-bottom; color: var(--primary);">${icon}</span> ${name}`;
    }
  }
}

window.filterSimulations = function() {
  const searchInput = document.getElementById("searchInput");
  if (!searchInput) return;

  const query = searchInput.value.toLowerCase();
  const items = document.querySelectorAll(".sim-item");

  items.forEach(item => {
    const text = item.innerText.toLowerCase();
    if (text.includes(query)) {
      item.classList.remove("hidden");
    } else {
      item.classList.add("hidden");
    }
  });
}

// ============================================================================
// --- PREMIUM GEOMETRY INSTRUMENTS ENGINE (NODE-BASED & TRACING) ---
// ============================================================================

const ICONS = {
  close: `<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>`,
  move: `<svg viewBox="0 0 24 24"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M19 9l3 3-3 3M9 19l3 3-3 3M2 12h20M12 2v20"/></svg>`,
  rotate: `<svg viewBox="0 0 24 24"><path d="M21 2v6h-6M3 12a9 9 0 0 1 15-6.7L21 8M3 22v-6h6M21 12a9 9 0 0 1-15 6.7L3 16"/></svg>`,
  resize: `<svg viewBox="0 0 24 24"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M4 12h16"/></svg>`,
  draw: `<svg viewBox="0 0 24 24"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`
};

// ============================================================================
// --- PREMIUM GEOMETRY INSTRUMENTS ENGINE (CANVAS & SVG BASED) ---
// ============================================================================

// ----------------------------------------------------
// 1. COMPASS ENGINE
// ----------------------------------------------------
const compCanvas = document.getElementById('compassCanvas');
const cCtx = compCanvas ? compCanvas.getContext('2d') : null;
let compW, compH, isCompassVisible = false;

const compass = {
    x: 0, y: 0, radius: 120, legLen: 220, angle: 0, color: '#22c55e',
    action: null, rotOffset: 0, scale: 1, startScale: 1, startDist: 1, moveOffsetX: 0, moveOffsetY: 0
};
const hndl = { move: {}, spread: {}, draw: {}, rot: {}, resize: {}, close: {} };

// USING STANDARD UNICODE INSTEAD OF FONT AWESOME FOR GUARANTEED VISIBILITY
const Icons = { move: '✥', gap: '↔', rot: '↻', resize: '⤢', close: '✖' };

function resizeCompass() {
    if (!compCanvas) return;
    compW = window.innerWidth; compH = window.innerHeight;
    const dpr = window.devicePixelRatio || 1;
    compCanvas.width = compW * dpr; compCanvas.height = compH * dpr;
    cCtx.scale(dpr, dpr);
    if (compass.x === 0) { compass.x = compW / 2; compass.y = compH / 2; }
    if (isCompassVisible) renderCompass();
}
window.addEventListener('resize', resizeCompass);

function drawIconC(ctx, x, y, icon, isMain = false, angle = 0) {
    ctx.save();
    if (isMain) {
        ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34,197,94,0.4)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.stroke();
    } else {
        ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(0,0,0,0.3)';
        const g = ctx.createLinearGradient(x - 12, y - 12, x + 12, y + 12);
        g.addColorStop(0, icon === Icons.close ? '#ff7675' : '#5b8def');
        g.addColorStop(1, icon === Icons.close ? '#d63031' : '#7c6dea');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.shadowBlur = 0;
        ctx.fillStyle = 'white'; 
        ctx.font = 'bold 18px Arial'; // NATIVE FONT FIX
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(icon, 0, 1); ctx.restore();
    }
    ctx.restore();
}

function renderCompass() {
    if (!cCtx) return;
    cCtx.clearRect(0, 0, compW, compH);
    const s = compass.scale;
    compass.color = (typeof __OPENX_SCOPE.currentColor !== 'undefined' ? __OPENX_SCOPE.currentColor : '#22c55e');
    const scaledLeg = compass.legLen * s;
    const px = compass.x + compass.radius * Math.cos(compass.angle);
    const py = compass.y + compass.radius * Math.sin(compass.angle);
    const dx = px - compass.x, dy = py - compass.y, dist = Math.sqrt(dx * dx + dy * dy);
    const midX = (compass.x + px) / 2, midY = (compass.y + py) / 2;
    const hLeg = Math.sqrt(Math.max(0, scaledLeg ** 2 - (dist / 2) ** 2));
    const aToMid = Math.atan2(dy, dx);
    const hx = midX + hLeg * Math.cos(aToMid - Math.PI / 2), hy = midY + hLeg * Math.sin(aToMid - Math.PI / 2);
    const aN = Math.atan2(compass.y - hy, compass.x - hx), aP = Math.atan2(py - hy, px - hx);
    const aH = Math.atan2(hy - midY, hx - midX);

    hndl.move = { x: compass.x - 80 * s * Math.cos(aN), y: compass.y - 80 * s * Math.sin(aN) };
    hndl.spread = { x: px - 80 * s * Math.cos(aP), y: py - 80 * s * Math.sin(aP) };
    hndl.draw = { x: px, y: py }; hndl.rot = { x: hx, y: hy };
    hndl.resize = { x: hx + 55 * s * Math.cos(aH), y: hy + 55 * s * Math.sin(aH) };
    hndl.close = { x: hndl.resize.x + 38 * s, y: hndl.resize.y };

    cCtx.lineCap = 'round'; cCtx.lineJoin = 'round';
    cCtx.save(); cCtx.translate(hx, hy); cCtx.rotate(aToMid);
    const tw = cCtx.createLinearGradient(0, 0, 0, -45 * s);
    tw.addColorStop(0, '#7f8c8d'); tw.addColorStop(1, '#bdc3c7'); cCtx.fillStyle = tw;
    cCtx.beginPath(); cCtx.moveTo(-6 * s, 0); cCtx.lineTo(6 * s, 0); cCtx.lineTo(2 * s, -45 * s); cCtx.lineTo(-2 * s, -45 * s); cCtx.closePath(); cCtx.fill(); cCtx.restore();
    
    cCtx.save();
    const mg = cCtx.createLinearGradient(hx, hy, compass.x, compass.y);
    mg.addColorStop(0, '#bdc3c7'); mg.addColorStop(1, '#7f8c8d');
    cCtx.strokeStyle = mg; cCtx.lineWidth = 14 * s;
    const nsx = compass.x - 20 * s * Math.cos(aN), nsy = compass.y - 20 * s * Math.sin(aN);
    cCtx.beginPath(); cCtx.moveTo(hx, hy); cCtx.lineTo(nsx, nsy); cCtx.stroke();
    cCtx.fillStyle = '#7f8c8d';
    cCtx.beginPath(); cCtx.moveTo(compass.x, compass.y); cCtx.lineTo(nsx + 6 * s * Math.cos(aN + Math.PI / 2), nsy + 6 * s * Math.sin(aN + Math.PI / 2)); cCtx.lineTo(nsx + 6 * s * Math.cos(aN - Math.PI / 2), nsy + 6 * s * Math.sin(aN - Math.PI / 2)); cCtx.fill(); cCtx.restore();
    
    cCtx.save();
    cCtx.strokeStyle = '#bdc3c7'; cCtx.lineWidth = 14 * s;
    const psx = px - 25 * s * Math.cos(aP), psy = py - 25 * s * Math.sin(aP);
    cCtx.beginPath(); cCtx.moveTo(hx, hy); cCtx.lineTo(psx, psy); cCtx.stroke();
    cCtx.fillStyle = '#f59e0b';
    cCtx.beginPath(); cCtx.moveTo(px, py); cCtx.lineTo(px - 30 * s * Math.cos(aP - 0.25), py - 30 * s * Math.sin(aP - 0.25)); cCtx.lineTo(px - 30 * s * Math.cos(aP + 0.25), py - 30 * s * Math.sin(aP + 0.25)); cCtx.fill();
    cCtx.fillStyle = compass.color;
    cCtx.beginPath(); cCtx.moveTo(px, py); cCtx.lineTo(px - 12 * s * Math.cos(aP - 0.15), py - 12 * s * Math.sin(aP - 0.15));
    cCtx.lineTo(px - 12 * s * Math.cos(aP + 0.15), py - 12 * s * Math.sin(aP + 0.15)); cCtx.fill(); cCtx.restore();

    cCtx.save();
    const hg = cCtx.createRadialGradient(hx, hy, 5 * s, hx, hy, 20 * s);
    hg.addColorStop(0, '#ecf0f1'); hg.addColorStop(1, '#95a5a6'); cCtx.fillStyle = hg;
    cCtx.beginPath(); cCtx.arc(hx, hy, 18 * s, 0, Math.PI * 2); cCtx.fill();
    cCtx.strokeStyle = '#7f8c8d'; cCtx.lineWidth = 2 * s; cCtx.stroke(); cCtx.restore();
    
    drawIconC(cCtx, hndl.draw.x, hndl.draw.y, '', true);
    drawIconC(cCtx, hndl.move.x, hndl.move.y, Icons.move);
    drawIconC(cCtx, hndl.spread.x, hndl.spread.y, Icons.gap);
    drawIconC(cCtx, hndl.rot.x, hndl.rot.y, Icons.rot);
    drawIconC(cCtx, hndl.resize.x, hndl.resize.y, Icons.resize, false, -Math.PI / 4);
    drawIconC(cCtx, hndl.close.x, hndl.close.y, Icons.close);
}

let compassTracePoints = [];

function compStart(e) {
    if (!isCompassVisible) return;
    const t = e.touches ? e.touches[0] : e;
    const p = { x: t.clientX, y: t.clientY };
    const D = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);

    if (D(p.x, p.y, hndl.close.x, hndl.close.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); window.closeCompass(); return; }
    if (D(p.x, p.y, hndl.move.x, hndl.move.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'move'; compass.moveOffsetX = compass.x - p.x; compass.moveOffsetY = compass.y - p.y; return; }
    if (D(p.x, p.y, hndl.rot.x, hndl.rot.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'rot'; compass.rotOffset = Math.atan2(p.y - compass.y, p.x - compass.x) - compass.angle; return; }
    if (D(p.x, p.y, hndl.resize.x, hndl.resize.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'resize'; compass.startScale = compass.scale; compass.startDist = Math.hypot(p.x - compass.x, p.y - compass.y); return; }
    if (D(p.x, p.y, hndl.spread.x, hndl.spread.y) < 25) { e.preventDefault(); e.stopImmediatePropagation(); compass.action = 'spread'; return; }
    if (D(p.x, p.y, hndl.draw.x, hndl.draw.y) < 35) {
        e.preventDefault(); e.stopImmediatePropagation(); 
        compass.action = 'draw'; 
        compass.lastA = Math.atan2(p.y - compass.y, p.x - compass.x);
        // FIX: Track mathematically exact rotation instead of mouse jitter
        compass.drawStartA = compass.lastA;
        compass.drawAccumulated = 0;
        return; 
    }
}

// GLOBAL EVENT INTERCEPTION FOR COMPASS
window.addEventListener('pointerdown', function(e) {
    if (!isCompassVisible) return;
    compStart(e);
}, true); // Capture phase

window.addEventListener('pointermove', function(e) {
    if (!compass.action) return; e.preventDefault();
    const t = e.touches ? e.touches[0] : e;
    const p = { x: t.clientX, y: t.clientY };
    if (compass.action === 'move') { compass.x = p.x + compass.moveOffsetX; compass.y = p.y + compass.moveOffsetY; }
    else if (compass.action === 'rot') compass.angle = Math.atan2(p.y - compass.y, p.x - compass.x) - compass.rotOffset;
    else if (compass.action === 'resize') compass.scale = Math.max((compass.radius / 2) / compass.legLen + 0.1, Math.min(3.0, compass.startScale * (Math.hypot(p.x - compass.x, p.y - compass.y) / compass.startDist)));
    else if (compass.action === 'spread') compass.radius = Math.max(30, Math.min((compass.legLen * compass.scale) * 1.95, Math.hypot(p.x - compass.x, p.y - compass.y)));
    else if (compass.action === 'draw') {
        const ca = Math.atan2(p.y - compass.y, p.x - compass.x);
        
        // FIX: Smooth accumulated angle calculation
        let diff = ca - compass.lastA;
        while (diff > Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        compass.drawAccumulated += diff;
        
        const useColor = typeof __OPENX_SCOPE.currentColor !== 'undefined' ? __OPENX_SCOPE.currentColor : '#000000';
        const useSize = typeof __OPENX_SCOPE.currentSize !== 'undefined' ? __OPENX_SCOPE.currentSize : 3;

        // Draw perfect LIVE Preview on Draft Canvas using math, not mouse paths
        if(typeof __OPENX_SCOPE.draftCtx !== 'undefined' && __OPENX_SCOPE.draftCtx) {
            __OPENX_SCOPE.draftCtx.save();
            __OPENX_SCOPE.draftCtx.globalCompositeOperation = 'source-over';
            __OPENX_SCOPE.draftCtx.strokeStyle = useColor;
            __OPENX_SCOPE.draftCtx.lineWidth = useSize;
            __OPENX_SCOPE.draftCtx.lineCap = 'round';
            __OPENX_SCOPE.draftCtx.beginPath();
            
            let ccw = compass.drawAccumulated < 0;
            __OPENX_SCOPE.draftCtx.arc(compass.x, compass.y, compass.radius, compass.drawStartA, compass.drawStartA + compass.drawAccumulated, ccw);
            __OPENX_SCOPE.draftCtx.stroke();
            __OPENX_SCOPE.draftCtx.restore();
        }
        
        compass.lastA = ca;
        compass.angle = ca;
    }
    renderCompass();
});

window.addEventListener('pointerup', function() {
    if (compass.action === 'draw' && Math.abs(compass.drawAccumulated) > 0.05) {
        const useColor = typeof __OPENX_SCOPE.currentColor !== 'undefined' ? __OPENX_SCOPE.currentColor : '#000000';
        const useSize = typeof __OPENX_SCOPE.currentSize !== 'undefined' ? __OPENX_SCOPE.currentSize : 3;
        
        // FIX: If they drew a full 360 circle, save it natively as a Circle object!
        if (Math.abs(compass.drawAccumulated) >= Math.PI * 1.95) {
            __OPENX_SCOPE.shapes.push({ tool: 'circle', x: compass.x, y: compass.y, radius: compass.radius, color: useColor, size: useSize });
        } else {
            // FIX: If it's a partial arc, generate a dense, mathematically perfect array of points
            const perfectPoints = [];
            const steps = Math.max(10, Math.abs(compass.drawAccumulated * (180 / Math.PI))); // At least 1 point per degree
            const stepAngle = compass.drawAccumulated / steps;
            
            for (let i = 0; i <= steps; i++) {
                const currentA = compass.drawStartA + (stepAngle * i);
                perfectPoints.push({
                    x: compass.x + compass.radius * Math.cos(currentA),
                    y: compass.y + compass.radius * Math.sin(currentA)
                });
            }
            __OPENX_SCOPE.shapes.push({ tool: 'pen', points: perfectPoints, color: useColor, size: useSize });
        }

        if(typeof __OPENX_SCOPE.draftCtx !== 'undefined' && __OPENX_SCOPE.draftCtx) __OPENX_SCOPE.draftCtx.clearRect(0, 0, __OPENX_SCOPE.canvas.width, __OPENX_SCOPE.canvas.height);
        if(typeof __OPENX_SCOPE.saveState === 'function') __OPENX_SCOPE.saveState();
        if(typeof __OPENX_SCOPE.redrawBoard === 'function') __OPENX_SCOPE.redrawBoard();
    }
    compass.action = null;
});

window.closeCompass = function () {
    isCompassVisible = false;
    if (compCanvas) {
        compCanvas.style.display = 'none';
    }
};


// ----------------------------------------------------
// 2. PROTRACTOR ENGINE (SVG)
// ----------------------------------------------------
const protSvg = document.getElementById('prot-svg');
const protContainer = document.getElementById('protractor-container');
let armAngle = 0, armFlipped = false, armDragging = false;
let protPosX = window.innerWidth / 2, protPosY = window.innerHeight / 2, protRot = 0, protWidth = 300, protAction = null;
let pSA, pSX, pSY, pSW, pSPX, pSPY;

function pNs(tag){return document.createElementNS('http://www.w3.org/2000/svg',tag);}

if (protSvg) {
    let protDraw = `
      <path d="M 50 400 A 350 350 0 0 1 750 400 Z" fill="rgba(91,141,239,0.08)" stroke="rgba(91,141,239,0.3)" stroke-width="1.5"/>
      <path d="M 90 400 A 310 310 0 0 1 710 400 L 630 400 A 230 230 0 0 0 170 400 Z" fill="rgba(124,109,234,0.12)"/>
      <line x1="50" y1="400" x2="750" y2="400" stroke="#444" stroke-width="2"/>
      <circle cx="400" cy="400" r="3" fill="#444"/>
      <line x1="400" y1="390" x2="400" y2="410" stroke="#444" stroke-width="1.5"/>
      <line x1="390" y1="400" x2="410" y2="400" stroke="#444" stroke-width="1.5"/>
    `;
    for(let i=0; i<=180; i++){
      const rad=(180-i)*Math.PI/180;
      const xO=400+350*Math.cos(rad), yO=400-350*Math.sin(rad);
      const rI=i%10===0?310:i%5===0?325:335;
      const xI=400+rI*Math.cos(rad), yI=400-rI*Math.sin(rad);
      protDraw+=`<line x1="${xI}" y1="${yI}" x2="${xO}" y2="${yO}" stroke="#555" stroke-width="${i%10===0?1.5:0.6}"/>`;
      if(i%10===0){
        const xE=400+310*Math.cos(rad), yE=400-310*Math.sin(rad);
        protDraw+=`<line x1="400" y1="400" x2="${xE}" y2="${yE}" stroke="rgba(0,0,0,0.12)" stroke-width="0.8"/>`;
        const r1=285, r2=255;
        const tx1=400+r1*Math.cos(rad), ty1=400-r1*Math.sin(rad);
        const tx2=400+r2*Math.cos(rad), ty2=400-r2*Math.sin(rad);
        protDraw+=`<text x="${tx1}" y="${ty1}" font-size="13" font-weight="bold" fill="#333" text-anchor="middle" transform="rotate(${i-90},${tx1},${ty1})">${i}</text>`;
        protDraw+=`<text x="${tx2}" y="${ty2}" font-size="13" fill="#666" text-anchor="middle" transform="rotate(${i-90},${tx2},${ty2})">${180-i}</text>`;
      }
    }
    protSvg.innerHTML = protDraw;
}

const armGroup = pNs('g');
if (protSvg) {
    armGroup.setAttribute('id','arm-group');
    protSvg.appendChild(armGroup);
}

const armFixed = pNs('line');
armFixed.setAttribute('x1','400'); armFixed.setAttribute('y1','400'); armFixed.setAttribute('x2',String(400+255)); armFixed.setAttribute('y2','400');
armFixed.setAttribute('stroke','#ef4444'); armFixed.setAttribute('stroke-width','3'); armFixed.setAttribute('stroke-dasharray','10,5'); armFixed.setAttribute('pointer-events','none');
armGroup.appendChild(armFixed);

const armMoving = pNs('line');
armMoving.setAttribute('x1','400'); armMoving.setAttribute('y1','400'); armMoving.setAttribute('x2',String(400+255)); armMoving.setAttribute('y2','400');
armMoving.setAttribute('stroke','#ef4444'); armMoving.setAttribute('stroke-width','3'); armMoving.setAttribute('pointer-events','none');
armGroup.appendChild(armMoving);

const angleArc = pNs('path');
angleArc.setAttribute('fill','rgba(239,68,68,0.1)'); angleArc.setAttribute('stroke','#ef4444'); angleArc.setAttribute('stroke-width','1.5'); angleArc.setAttribute('pointer-events','none');
armGroup.appendChild(angleArc);

const angleLabel = pNs('text');
angleLabel.setAttribute('fill','#c0392b'); angleLabel.setAttribute('font-size','22'); angleLabel.setAttribute('font-weight','bold'); angleLabel.setAttribute('text-anchor','middle'); angleLabel.setAttribute('pointer-events','none');
armGroup.appendChild(angleLabel);

function makeArmHandle(label, fill){
  const g=pNs('g'); g.style.cursor='grab';
  const hit=pNs('circle'); hit.setAttribute('r','35'); hit.setAttribute('fill','transparent'); hit.setAttribute('stroke','none');
  const c=pNs('circle'); c.setAttribute('r','14'); c.setAttribute('fill',fill); c.setAttribute('stroke','#fff'); c.setAttribute('stroke-width','2.5');
  const t=pNs('text'); t.setAttribute('text-anchor','middle'); t.setAttribute('dy','6'); t.setAttribute('fill','white'); t.setAttribute('font-size','16'); t.setAttribute('font-weight','bold'); t.setAttribute('pointer-events','none'); t.textContent=label;
  g.appendChild(hit); g.appendChild(c); g.appendChild(t); armGroup.appendChild(g);
  return {g,hit,c,t};
}

const handleC = makeArmHandle('','#5b8def'); handleC.c.setAttribute('r','16');
const handleA = makeArmHandle('','#ef4444'); handleA.c.setAttribute('r','16');
const tickG = pNs('g'); tickG.style.cursor='pointer'; tickG.style.display='none';
const tickC = pNs('circle'); tickC.setAttribute('r','22'); tickC.setAttribute('fill','#22c55e'); tickC.setAttribute('stroke','#fff'); tickC.setAttribute('stroke-width','2.5');
const tickT = pNs('text'); tickT.setAttribute('text-anchor','middle'); tickT.setAttribute('dy','8'); tickT.setAttribute('fill','white'); tickT.setAttribute('font-size','22'); tickT.setAttribute('font-weight','bold'); tickT.setAttribute('pointer-events','none'); tickT.textContent='✓';
tickG.appendChild(tickC); tickG.appendChild(tickT); armGroup.appendChild(tickG);

window.updateArms = function() {
    const cx=400, cy=400, AL=255, outerR=385, rad=armAngle*Math.PI/180;
    const ax=cx+outerR*Math.cos(-rad), ay=cy+outerR*Math.sin(-rad);
    const cSide=armFlipped?-1:1, ccx=cx+385*cSide, ccy=cy;
    let ca=armAngle; if(ca<0) ca=0; if(ca>180) ca=180;
    if(armAngle!==ca){ armAngle=ca; return updateArms(); }
    
    armMoving.setAttribute('x2',ax.toFixed(1)); armMoving.setAttribute('y2',ay.toFixed(1));
    armFixed.setAttribute('x2',ccx.toFixed(1)); armFixed.setAttribute('y2',ccy.toFixed(1));
    
    handleA.hit.setAttribute('cx',ax.toFixed(1)); handleA.hit.setAttribute('cy',ay.toFixed(1));
    handleA.c.setAttribute('cx',ax.toFixed(1)); handleA.c.setAttribute('cy',ay.toFixed(1));
    handleA.t.setAttribute('x',ax.toFixed(1)); handleA.t.setAttribute('y',ay.toFixed(1));
    
    handleC.hit.setAttribute('cx',ccx.toFixed(1)); handleC.hit.setAttribute('cy',ccy.toFixed(1));
    handleC.c.setAttribute('cx',ccx.toFixed(1)); handleC.c.setAttribute('cy',ccy.toFixed(1));
    handleC.t.setAttribute('x',ccx.toFixed(1)); handleC.t.setAttribute('y',ccy.toFixed(1));
    
    const total=armFlipped?180-armAngle:armAngle;
    if(total>0.5){
        const arcR=65, sRad=armFlipped?Math.PI:0, eRad=-rad;
        const exS=cx+arcR*Math.cos(sRad), eyS=cy+arcR*Math.sin(sRad);
        const exA=cx+arcR*Math.cos(eRad), eyA=cy+arcR*Math.sin(eRad);
        const lg=total>180?1:0, sw=armFlipped?1:0;
        angleArc.setAttribute('d',`M${cx} ${cy}L${exS.toFixed(1)} ${eyS.toFixed(1)}A${arcR} ${arcR} 0 ${lg} ${sw} ${exA.toFixed(1)} ${eyA.toFixed(1)}Z`);
        let hRad=armFlipped?(Math.PI+(2*Math.PI-rad))/2-2*Math.PI:-rad/2;
        const lr=arcR+20;
        const lx=cx+lr*Math.cos(hRad), ly=cy+lr*Math.sin(hRad);
        angleLabel.setAttribute('x',lx.toFixed(1)); angleLabel.setAttribute('y',(ly+5).toFixed(1));
        angleLabel.textContent=total.toFixed(1)+'°';
        tickG.style.display='block'; tickC.setAttribute('cx',lx.toFixed(1)); tickC.setAttribute('cy',(ly-38).toFixed(1)); tickT.setAttribute('x',lx.toFixed(1)); tickT.setAttribute('y',(ly-38).toFixed(1));
    } else { angleArc.setAttribute('d',''); angleLabel.textContent=''; tickG.style.display='none'; }
    
    let colorToUse = typeof __OPENX_SCOPE.currentColor !== 'undefined' ? __OPENX_SCOPE.currentColor : '#000000';
    handleA.c.setAttribute('fill', colorToUse);
    armMoving.setAttribute('stroke', colorToUse);
    angleArc.setAttribute('stroke', colorToUse);
    angleLabel.setAttribute('fill', colorToUse);
}

function updateProt() {
    if (!protContainer) return;
    protContainer.style.width = protWidth + 'px';
    protContainer.style.left = protPosX + 'px'; protContainer.style.top = protPosY + 'px';
    protContainer.style.transform = `translate(-50%,-88.88%) rotate(${protRot}deg)`;
}

function drawProtractorLine() {
    const cRect = __OPENX_SCOPE.canvas.getBoundingClientRect();
    const bx = protPosX - cRect.left;
    const by = protPosY - cRect.top;
    const containerWidth = parseFloat(protContainer.style.width) || protWidth;
    const lineLen = (385 / 800) * containerWidth;
    const totalRad = (armAngle - protRot) * Math.PI / 180;
    const ax = bx + lineLen * Math.cos(-totalRad);
    const ay = by + lineLen * Math.sin(-totalRad);

    let colorToUse = typeof __OPENX_SCOPE.currentColor !== 'undefined' ? __OPENX_SCOPE.currentColor : '#000000';
    let sizeToUse = typeof __OPENX_SCOPE.currentSize !== 'undefined' ? __OPENX_SCOPE.currentSize : 3;
    __OPENX_SCOPE.shapes.push({ tool: 'line', x1: bx, y1: by, x2: ax, y2: ay, color: colorToUse, size: sizeToUse });
    if(typeof __OPENX_SCOPE.saveState === 'function') __OPENX_SCOPE.saveState();
    if(typeof __OPENX_SCOPE.redrawBoard === 'function') __OPENX_SCOPE.redrawBoard();
}

const pDown = (e, ac) => {
    e.preventDefault(); e.stopPropagation(); protAction = ac;
    pSX = e.clientX || (e.touches ? e.touches[0].clientX : 0); pSY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
    pSPX = protPosX; pSPY = protPosY; pSW = protWidth;
    const r = protContainer.getBoundingClientRect();
    const cx2 = r.left + r.width / 2, cy2 = r.top + r.height * 0.88;
    pSA = Math.atan2(pSY - cy2, pSX - cx2) * (180 / Math.PI) - protRot;
};

// GLOBAL EVENT INTERCEPTION FOR PROTRACTOR
window.addEventListener('pointerdown', function(e) {
    const pContainer = document.getElementById('protractor-container');
    if (!pContainer || pContainer.style.display !== 'block') return;
    const D = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
    
    // Check hit on the green checkmark
    if (tickG.style.display === 'block') {
        const tBox = tickC.getBoundingClientRect();
        const tx = tBox.left + tBox.width/2;
        const ty = tBox.top + tBox.height/2;
        if (D(e.clientX, e.clientY, tx, ty) < 25) {
            e.preventDefault(); e.stopImmediatePropagation();
            drawProtractorLine();
            return;
        }
    }
    
    // Check hit on the red rotating arm
    const aBox = handleA.c.getBoundingClientRect();
    const ax = aBox.left + aBox.width/2;
    const ay = aBox.top + aBox.height/2;
    if (D(e.clientX, e.clientY, ax, ay) < 30) {
        e.preventDefault(); e.stopImmediatePropagation();
        armDragging = true;
        return;
    }
}, true); // Capture phase

window.addEventListener('pointermove', function(e) {
    if (armDragging) {
        e.stopPropagation();
        const r = protSvg.getBoundingClientRect();
        const mx = (e.clientX - r.left) / r.width * 800, my = (e.clientY - r.top) / r.height * 450;
        const dx = mx - 400, dy = my - 400;
        let ang = -Math.atan2(dy, dx) * 180 / Math.PI - protRot;
        ang = ((ang % 360) + 360) % 360;
        if (ang > 180) ang = (ang >= 270) ? 0 : 180;
        if (e.shiftKey) ang = Math.round(ang / 5) * 5;
        armAngle = ang; 
        updateArms();
        return;
    }
    if (!protAction) return;
    const cx2 = e.clientX, cy2 = e.clientY;
    if (protAction === 'move') { protPosX = pSPX + (cx2 - pSX); protPosY = pSPY + (cy2 - pSY); }
    else if (protAction === 'rotate') { const r = protContainer.getBoundingClientRect(); const ox = r.left + r.width / 2, oy = r.top + r.height * 0.88; protRot = Math.atan2(cy2 - oy, cx2 - ox) * (180 / Math.PI) - pSA; }
    else if (protAction === 'resize') { protWidth = Math.max(250, pSW + (cx2 - pSX) * 2); protContainer.style.width = protWidth + 'px'; }
    updateProt();
}, true);

window.addEventListener('pointerup', function() {
    armDragging = false;
    protAction = null;
}, true);

if (protContainer) {
    document.getElementById('prot-btn-move')?.addEventListener('pointerdown', e => pDown(e, 'move'));
    document.getElementById('prot-btn-rotate')?.addEventListener('pointerdown', e => pDown(e, 'rotate'));
    document.getElementById('prot-btn-resize')?.addEventListener('pointerdown', e => pDown(e, 'resize'));
    document.getElementById('prot-btn-reset')?.addEventListener('pointerdown', e => { e.stopPropagation(); protRot = 0; updateProt(); });
    document.getElementById('prot-btn-flip')?.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); armFlipped = !armFlipped; armAngle = 0; updateArms(); });
    document.getElementById('prot-btn-delete')?.addEventListener('pointerdown', e => { window.closeProtractor(); });
}

window.closeProtractor = function () {
    if (protContainer) protContainer.style.display = 'none';
    document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
};


// ----------------------------------------------------
// 3. RULER ENGINE
// ----------------------------------------------------
const PPC = 62, RH = 88, RTOP = 52, RMIN = 3, RMAX = 30;
const rW2 = document.getElementById('ruler-wrapper');
const rCvs = document.getElementById('ruler-canvas');
const rCtx2 = rCvs ? rCvs.getContext('2d') : null;
const rkn = document.getElementById('rot-knob');
const rst = document.getElementById('rot-stem');
const rrsz = document.getElementById('ruler-resize-handle');
const rmv = document.getElementById('ruler-move-btn');
const rrst = document.getElementById('ruler-reset-btn');
let rSt = { x: 0, y: 0, cm: 15, angle: 0 };
let rulerVisible = false;

function rWpx() { return Math.round(rSt.cm * PPC); }
function rTransform() {
    if (!rW2) return;
    const w = rWpx();
    rW2.style.left = rSt.x + 'px'; rW2.style.top = (rSt.y - RTOP) + 'px';
    rW2.style.transformOrigin = `${w / 2}px ${RTOP + RH / 2}px`;
    rW2.style.transform = `rotate(${rSt.angle}deg)`;
}

function rRR(c, x, y, w, h, r2) {
    c.beginPath(); c.moveTo(x + r2, y); c.lineTo(x + w - r2, y); c.arcTo(x + w, y, x + w, y + r2, r2); c.lineTo(x + w, y + h - r2); c.arcTo(x + w, y + h, x + w - r2, y + h, r2); c.lineTo(x + r2, y + h); c.arcTo(x, y + h, x, y + h - r2, r2); c.lineTo(x, y + r2); c.arcTo(x, y, x + r2, y, r2); c.closePath();
}

function rScale(w) {
    const sx = 6, tb = 6, tmm = rSt.cm * 10;
    for (let mm = 0; mm <= tmm; mm++) {
        const x = sx + mm * PPC / 10; if (x > w - 4) break;
        let th2, lw2, col;
        if (mm % 10 === 0) { th2 = 28; lw2 = 2; col = '#2c3e50'; }
        else if (mm % 5 === 0) { th2 = 19; lw2 = 1.5; col = 'rgba(44,62,80,0.8)'; }
        else if (mm % 2 === 0) { th2 = 10; lw2 = 1; col = 'rgba(44,62,80,0.55)'; }
        else { th2 = 6; lw2 = 0.8; col = 'rgba(44,62,80,0.38)'; }
        rCtx2.strokeStyle = col; rCtx2.lineWidth = lw2; rCtx2.lineCap = 'round';
        rCtx2.beginPath(); rCtx2.moveTo(x, tb); rCtx2.lineTo(x, tb + th2); rCtx2.stroke();
        if (mm % 10 === 0) { rCtx2.font = 'bold 13px "Courier New",monospace'; rCtx2.fillStyle = '#2c3e50'; rCtx2.textBaseline = 'top'; rCtx2.textAlign = mm === 0 ? 'left' : 'center'; rCtx2.fillText(mm === 0 ? '0' : String(mm / 10), mm === 0 ? x + 2 : x, tb + th2 + 3); }
    }
    rCtx2.lineCap = 'butt';
}

window.__redrawRuler = function () {
    if (!rCvs || !rCtx2) return;
    const w = rWpx();
    const rDpr2 = window.devicePixelRatio || 1;
    rCvs.width = w * rDpr2; rCvs.height = RH * rDpr2;
    rCvs.style.width = w + 'px'; rCvs.style.height = RH + 'px';
    rCtx2.scale(rDpr2, rDpr2);

    rCtx2.fillStyle = 'rgba(255,255,255,0.85)';
    rRR(rCtx2, 0, 0, w, RH, 6); rCtx2.fill();

    rCtx2.strokeStyle = 'rgba(0,0,0,0.15)'; rCtx2.lineWidth = 1.2;
    rRR(rCtx2, 0.5, 0.5, w - 1, RH - 1, 6); rCtx2.stroke();

    rCtx2.strokeStyle = 'rgba(0,0,0,0.15)'; rCtx2.lineWidth = 0.8; rCtx2.setLineDash([5, 4]);
    rCtx2.beginPath(); rCtx2.moveTo(8, RH / 2); rCtx2.lineTo(w - 8, RH / 2); rCtx2.stroke();
    rCtx2.setLineDash([]);

    rScale(w);
    rCtx2.save(); rCtx2.translate(w, RH); rCtx2.rotate(Math.PI);
    rScale(w);
    rCtx2.restore();

    if (rkn) rkn.style.left = (w / 2 - 11) + 'px';
    if (rst) rst.style.left = (w / 2 - 1) + 'px';
    if (rmv) { rmv.style.left = (w / 2 - 11) + 'px'; rmv.style.top = (RTOP + RH / 2 - 11) + 'px'; }
    if (rrst) { rrst.style.left = '10px'; rrst.style.top = (RTOP + RH / 2 - 11) + 'px'; }
    const closeBtn = document.getElementById('ruler-close-btn');
    if (closeBtn) { closeBtn.style.left = (w - 36) + 'px'; closeBtn.style.top = (RTOP + RH / 2 - 11) + 'px'; }
    if (rrsz) { rrsz.style.left = (w - 1) + 'px'; rrsz.style.top = (RTOP + RH / 2 - 11) + 'px'; }
}

function snapRuler(cx2, cy2) {
    const r = rCvs.getBoundingClientRect();
    const rad = rSt.angle * Math.PI / 180;
    const ux = Math.cos(rad), uy = Math.sin(rad);
    const rcx = (r.left + r.right) / 2;
    const rcy = (r.top + r.bottom) / 2;
    const perpX = -Math.sin(rad);
    const perpY = Math.cos(rad);
    const edgeX = rcx - perpX * (RH / 2);
    const edgeY = rcy - perpY * (RH / 2);
    const dx = cx2 - edgeX;
    const dy = cy2 - edgeY;
    const proj = dx * ux + dy * uy;
    return { x: edgeX + proj * ux, y: edgeY + proj * uy, proj };
}

let rLA = false, rLSX, rLSY, rLCX, rLCY;
let rulerTracePoints = [];

function rPD(e) {
    if (!rulerVisible || !e.target.closest('#ruler-canvas')) return;
    const p = e.touches ? e.touches[0] : e;
    const sn = snapRuler(p.clientX, p.clientY);
    const dr = __OPENX_SCOPE.canvas.getBoundingClientRect();
    rLSX = sn.x - dr.left; rLSY = sn.y - dr.top; rLCX = rLSX; rLCY = rLSY;
    rLA = true;
    rulerTracePoints = [{ x: rLSX, y: rLSY }];
    e.preventDefault();
}

function rPM(e) {
    if (!rLA) return;
    const p = e.touches ? e.touches[0] : e;
    const sn = snapRuler(p.clientX, p.clientY);
    const dr = __OPENX_SCOPE.canvas.getBoundingClientRect();
    rLCX = sn.x - dr.left; rLCY = sn.y - dr.top;
    rulerTracePoints.push({ x: rLCX, y: rLCY });

    if(typeof __OPENX_SCOPE.draftCtx !== 'undefined' && __OPENX_SCOPE.draftCtx) {
        __OPENX_SCOPE.draftCtx.clearRect(0, 0, __OPENX_SCOPE.canvas.width, __OPENX_SCOPE.canvas.height);
        __OPENX_SCOPE.draftCtx.save();
        __OPENX_SCOPE.draftCtx.globalCompositeOperation = 'source-over';
        let colorToUse = typeof __OPENX_SCOPE.currentColor !== 'undefined' ? __OPENX_SCOPE.currentColor : '#000000';
        let sizeToUse = typeof __OPENX_SCOPE.currentSize !== 'undefined' ? __OPENX_SCOPE.currentSize : 3;
        __OPENX_SCOPE.draftCtx.strokeStyle = colorToUse;
        __OPENX_SCOPE.draftCtx.lineWidth = sizeToUse;
        __OPENX_SCOPE.draftCtx.lineCap = 'round';
        __OPENX_SCOPE.draftCtx.beginPath();
        __OPENX_SCOPE.draftCtx.moveTo(rLSX, rLSY);
        __OPENX_SCOPE.draftCtx.lineTo(rLCX, rLCY);
        __OPENX_SCOPE.draftCtx.stroke();
        __OPENX_SCOPE.draftCtx.restore();
    }
    e.preventDefault();
}

function rPU() {
    if (!rLA) return;
    rLA = false;
    if (rulerTracePoints.length > 1) {
        let colorToUse = typeof __OPENX_SCOPE.currentColor !== 'undefined' ? __OPENX_SCOPE.currentColor : '#000000';
        let sizeToUse = typeof __OPENX_SCOPE.currentSize !== 'undefined' ? __OPENX_SCOPE.currentSize : 3;
        __OPENX_SCOPE.shapes.push({ tool: 'line', x1: rLSX, y1: rLSY, x2: rLCX, y2: rLCY, color: colorToUse, size: sizeToUse });
        if(typeof __OPENX_SCOPE.draftCtx !== 'undefined' && __OPENX_SCOPE.draftCtx) __OPENX_SCOPE.draftCtx.clearRect(0, 0, __OPENX_SCOPE.canvas.width, __OPENX_SCOPE.canvas.height);
        if(typeof __OPENX_SCOPE.saveState === 'function') __OPENX_SCOPE.saveState();
        if(typeof __OPENX_SCOPE.redrawBoard === 'function') __OPENX_SCOPE.redrawBoard();
    }
}

if (rCvs) {
    rCvs.addEventListener('pointerdown', rPD);
    document.addEventListener('pointermove', rPM);
    document.addEventListener('pointerup', rPU);
    document.addEventListener('pointercancel', rPU);

    let dn = false, sx, sy, ox, oy;
    if (rmv) rmv.addEventListener('pointerdown', e => { dn = true; sx = e.clientX; sy = e.clientY; ox = rSt.x; oy = rSt.y; e.preventDefault(); e.stopPropagation(); });
    document.addEventListener('pointermove', e => { if (!dn) return; rSt.x = ox + e.clientX - sx; rSt.y = oy + e.clientY - sy; rTransform(); });
    document.addEventListener('pointerup', () => { dn = false; });

    let d2n = false, s2x, s2y, oc;
    if (rrsz) rrsz.addEventListener('pointerdown', e => { d2n = true; s2x = e.clientX; s2y = e.clientY; oc = rSt.cm; e.preventDefault(); e.stopPropagation(); });
    document.addEventListener('pointermove', e => {
        if (!d2n) return;
        const rad = rSt.angle * Math.PI / 180;
        const proj = (e.clientX - s2x) * Math.cos(rad) + (e.clientY - s2y) * Math.sin(rad);
        const raw = oc + proj / PPC;
        rSt.cm = Math.max(RMIN, Math.min(RMAX, Math.round(raw * 20) / 20));
        window.__redrawRuler();
        rTransform();
    });
    document.addEventListener('pointerup', () => { d2n = false; });

    let r3n = false;
    if (rkn) rkn.addEventListener('pointerdown', e => { r3n = true; e.preventDefault(); e.stopPropagation(); });
    document.addEventListener('pointermove', e => {
        if (!r3n) return;
        const r = rCvs.getBoundingClientRect();
        const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
        rSt.angle = Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI + 90;
        rTransform();
    });
    document.addEventListener('pointerup', () => { r3n = false; });

    if (rrst) rrst.addEventListener('click', () => { rSt.angle = 0; rTransform(); });
    document.getElementById('ruler-close-btn')?.addEventListener('click', () => window.closeRuler());
}

window.closeRuler = function () {
    rulerVisible = false;
    if (rW2) rW2.style.display = 'none';
    document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
};

// ----------------------------------------------------
// 4. BINDINGS TO DROPDOWN MENUS
// ----------------------------------------------------
document.getElementById('btnGeoCompass')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  isCompassVisible = true;
  compass.x = window.innerWidth / 2;
  compass.y = window.innerHeight / 2;
  if (compCanvas) {
    compCanvas.style.display = 'block';
    resizeCompass();
    if (typeof renderCompass === 'function') renderCompass();
  }
});

document.getElementById('btnGeoProtractor')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  if (protContainer) {
    protContainer.style.display = 'block';
    protPosX = window.innerWidth / 2;
    protPosY = window.innerHeight / 2;
    protRot = 0;
    protWidth = Math.min(550, window.innerWidth * 0.8);
    updateProt();
    if (typeof updateArms === 'function') updateArms();
  }
});

document.getElementById('btnGeoRuler')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  rulerVisible = true;
  if (rW2) {
    rSt.cm = 15;
    rSt.angle = 0;
    rSt.x = Math.round((window.innerWidth - rWpx()) / 2);
    rSt.y = Math.round((window.innerHeight - RH) / 2);
    rW2.style.display = 'block';
    if (typeof window.__redrawRuler === 'function') window.__redrawRuler();
    rTransform();
  }
});

// =========================================================
// GEOMETRY TOOLS MENU
// =========================================================
const btnGeometryTools = document.getElementById('btnGeometryTools');
const geometryToolsDropdownMenu = document.getElementById('geometryToolsDropdownMenu');

btnGeometryTools?.addEventListener('click', (event) => {
  event.stopPropagation();
  geometryToolsDropdownMenu?.classList.toggle('hidden');

  // Keep the More menu independent from the new Geometry Tools menu.
  document.getElementById('moreDropdownMenu')?.classList.add('hidden');
  document.getElementById('exportDropdownMenu')?.classList.add('hidden');
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.geometry-tools-container')) {
    geometryToolsDropdownMenu?.classList.add('hidden');
  }
});

// =========================================================
// GEOMETRY TOOLS DROPDOWN ACTIVATORS
// =========================================================
document.getElementById('btnGeoCompass')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  isCompassVisible = true;
  compass.x = window.innerWidth / 2;
  compass.y = window.innerHeight / 2;
  if (compCanvas) {
    compCanvas.style.display = 'block';
    compCanvas.style.pointerEvents = 'auto';
    resizeCompass();
    renderCompass();
  }
});

document.getElementById('btnGeoProtractor')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  if (protContainer) {
    protContainer.style.display = 'block';
    protPosX = window.innerWidth / 2;
    protPosY = window.innerHeight / 2;
    protRot = 0;
    protWidth = Math.min(550, window.innerWidth * 0.8);
    updateProt();
    updateArms();
  }
});

document.getElementById('btnGeoRuler')?.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  document.getElementById('geometryToolsDropdownMenu')?.classList.add('hidden');
  
  rulerVisible = true;
  if (rW2) {
    rSt.cm = 15;
    rSt.angle = 0;
    rSt.x = Math.round((window.innerWidth - rWpx()) / 2);
    rSt.y = Math.round((window.innerHeight - RH) / 2);
    rW2.style.display = 'block';
    if (typeof window.__redrawRuler === 'function') window.__redrawRuler();
    rTransform();
  }
});

/* ===== OPENX SCREENSHOT-STYLE STYLUS PANEL ===== */
(() => {
  const modal = document.getElementById('openxStylusModal');
  const opener = document.getElementById('btnStylusGroup');
  const closeBtn = document.getElementById('openxStylusClose');
  const title = document.getElementById('openxStylusTitle');
  const size = document.getElementById('openxStylusSize');
  const preview = document.getElementById('openxStylusColorPreview');
  const tray = document.getElementById('openxStylusTray');
  const colorsBox = document.getElementById('openxStylusColors');
  if (!modal || !opener || !size || !preview || !tray || !colorsBox) return;

// --- 1 & 2: INJECT CSS TO REDUCE HEIGHT & MOVE TO BOTTOM ---
  if (!document.getElementById('stylus-panel-override')) {
    const style = document.createElement('style');
    style.id = 'stylus-panel-override';
    style.innerHTML = `
    #openxStylusModal {
        top: auto !important;
        bottom: 85px !important; 
        left: 50% !important; 
        transform: translateX(-50%) scale(0.70) !important; 
        transform-origin: bottom center !important;
      }
      #openxStylusColors {
        display: block !important; /* Grid ko hata kar block banayega */
      }
      .custom-spectrum-picker {
        width: 100%;
        height: 100%;
        min-height: 220px; /* <--- Pura space lene ke liye nayi height */
        border-radius: 8px;
        cursor: crosshair;
        box-shadow: inset 0 2px 5px rgba(0,0,0,0.5);
        border: 2px solid #475569;
        touch-action: none;
        display: block;
      }
    `;
    document.head.appendChild(style);
  }
 // Puraane 12 colours hatao
  colorsBox.innerHTML = ''; 
  
  // --- 3: CREATE CIRCULAR/GRADIENT COLOR MIX PALETTE ---
  const spectrumCanvas = document.createElement('canvas');
  spectrumCanvas.className = 'custom-spectrum-picker';
  spectrumCanvas.width = 140;
  spectrumCanvas.height = 220; // <--- YAHAN 95 SE 220 KAREIN
  const sCtx = spectrumCanvas.getContext('2d');
  
  // Horizontal Hue Gradient (Rainbow Spectrum)
  const gradH = sCtx.createLinearGradient(0, 0, spectrumCanvas.width, 0);
  gradH.addColorStop(0, '#ff0000');
  gradH.addColorStop(0.17, '#ffff00');
  gradH.addColorStop(0.33, '#00ff00');
  gradH.addColorStop(0.5, '#00ffff');
  gradH.addColorStop(0.67, '#0000ff');
  gradH.addColorStop(0.83, '#ff00ff');
  gradH.addColorStop(1, '#ff0000');
  sCtx.fillStyle = gradH;
  sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

  // Vertical White to Black Gradient (Lightness/Brightness mix)
  const gradV = sCtx.createLinearGradient(0, 0, 0, spectrumCanvas.height);
  gradV.addColorStop(0, 'rgba(255,255,255,1)');
  gradV.addColorStop(0.5, 'rgba(255,255,255,0)');
  gradV.addColorStop(0.5, 'rgba(0,0,0,0)');
  gradV.addColorStop(1, 'rgba(0,0,0,1)');
  sCtx.fillStyle = gradV;
  sCtx.fillRect(0, 0, spectrumCanvas.width, spectrumCanvas.height);

  colorsBox.appendChild(spectrumCanvas);

  // Logic to Pick Color from the Spectrum Canvas
  let isPicking = false;
  const pickColor = (e) => {
    const rect = spectrumCanvas.getBoundingClientRect();
    // Scale adjustment due to CSS transform scale(0.70)
    const scaleY = spectrumCanvas.height / rect.height;
    const scaleX = spectrumCanvas.width / rect.width;
    
    let x = (e.clientX - rect.left) * scaleX;
    let y = (e.clientY - rect.top) * scaleY;
    
    x = Math.max(0, Math.min(x, spectrumCanvas.width - 1));
    y = Math.max(0, Math.min(y, spectrumCanvas.height - 1));

    const pixel = sCtx.getImageData(x, y, 1, 1).data;
    const hex = '#' + [pixel[0], pixel[1], pixel[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    
    __OPENX_SCOPE.currentColor = hex; 
    __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] = hex; 
    if (typeof __OPENX_SCOPE.mainColorPicker !== 'undefined' && __OPENX_SCOPE.mainColorPicker) __OPENX_SCOPE.mainColorPicker.value = hex; 
    if (typeof __OPENX_SCOPE.updateSizePreview === 'function') __OPENX_SCOPE.updateSizePreview(); 
    refresh();
  };

  spectrumCanvas.addEventListener('pointerdown', (e) => {
    isPicking = true;
    pickColor(e);
    try { spectrumCanvas.setPointerCapture(e.pointerId); } catch(err){}
  });
  spectrumCanvas.addEventListener('pointermove', (e) => {
    if (isPicking) pickColor(e);
  });
  spectrumCanvas.addEventListener('pointerup', (e) => {
    isPicking = false;
    try { spectrumCanvas.releasePointerCapture(e.pointerId); } catch(err){}
  });

  // Native picker fallback (hidden but functional for preview click)
  const picker = document.createElement('input');
  picker.type = 'color'; 
  picker.value = __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] || '#000000'; 
  picker.style.cssText='position:absolute;opacity:0;width:1px;height:1px;pointer-events:none';
  colorsBox.appendChild(picker);

  const refresh = () => {
    const c = __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] || '#000000';
    preview.style.background = c; picker.value = c;
    size.max = __OPENX_SCOPE.toolMaxSizes[__OPENX_SCOPE.currentTool] || 100; size.value = __OPENX_SCOPE.toolSizes[__OPENX_SCOPE.currentTool] || 3;
    title.textContent = tray.querySelector('.openx-stylus-tool.active')?.dataset.openxName || __OPENX_SCOPE.currentTool;
  };
  
  const open = () => { __OPENX_SCOPE.closePopovers(); modal.classList.remove('hidden'); modal.setAttribute('aria-hidden','false'); refresh(); };
  const close = () => { modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); };

  // Capture phase prevents the old horizontal stylus popover from opening.
  opener.addEventListener('pointerdown', e => { e.preventDefault(); e.stopImmediatePropagation(); open(); }, true);
  opener.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
  closeBtn?.addEventListener('click', close);
  modal.addEventListener('pointerdown', e => { if (e.target === modal) close(); });
  
  tray.addEventListener('click', e => {
    const b = e.target.closest('.openx-stylus-tool'); if (!b) return;
    __OPENX_SCOPE.currentTool = b.dataset.openxTool; __OPENX_SCOPE.currentColor = __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] || '#000000'; __OPENX_SCOPE.currentSize = __OPENX_SCOPE.toolSizes[__OPENX_SCOPE.currentTool] || 4;
    tray.querySelectorAll('.openx-stylus-tool').forEach(x => x.classList.toggle('active', x === b));
    document.querySelectorAll('.horizontal-popover .tool').forEach(x => x.classList.toggle('active', x.dataset.tool === __OPENX_SCOPE.currentTool));
    refresh();
  });

  // Jaise hi canvas par first touch hoga, panel band ho jayega
  document.getElementById('board').addEventListener('pointerdown', () => {
    if (!modal.classList.contains('hidden')) {
      close();
    }
  });
  
  size.addEventListener('input', () => { __OPENX_SCOPE.setToolSize(__OPENX_SCOPE.currentTool, Number(size.value)); __OPENX_SCOPE.currentSize = Number(size.value); __OPENX_SCOPE.updateSizePreview(); });
  
  preview.addEventListener('click', () => picker.click());
  picker.addEventListener('input', () => { __OPENX_SCOPE.currentColor = picker.value; __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] = __OPENX_SCOPE.currentColor; if (__OPENX_SCOPE.mainColorPicker) __OPENX_SCOPE.mainColorPicker.value = __OPENX_SCOPE.currentColor; __OPENX_SCOPE.updateSizePreview(); refresh(); });
})();


// ===== OPENX MORE MENU: RESTORED FUNCTIONALITY =====
(() => {
  const byId = id => document.getElementById(id);
  const hideMore = () => byId('moreDropdownMenu')?.classList.add('hidden');
  const showUtility = (title, body) => {
    const modal = byId('openxUtilityModal');
    const content = byId('openxUtilityContent');
    if (!modal || !content) return;
    content.innerHTML = `<h2 style="margin:0 0 16px">${title}</h2>${body}`;
    modal.classList.remove('hidden');
  };

  byId('moreSticky')?.addEventListener('click', e => { e.stopPropagation(); __OPENX_SCOPE.handleToolAction('sticky'); hideMore(); });
  byId('moreImage')?.addEventListener('click', e => { e.stopPropagation(); __OPENX_SCOPE.handleToolAction('image'); hideMore(); });
  byId('more3DWorld')?.addEventListener('click', e => {
    e.stopPropagation();
    hideMore();
    const overlay = byId('openx3DWorldOverlay');
    const frame = byId('openx3DWorldFrame');
    if (!overlay || !frame) return;
    if (frame.getAttribute('src') !== './3D World.html') frame.setAttribute('src', './3D World.html');
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  });
  byId('close3DWorld')?.addEventListener('click', () => {
    const overlay = byId('openx3DWorldOverlay');
    const frame = byId('openx3DWorldFrame');
    overlay?.classList.add('hidden');
    overlay?.setAttribute('aria-hidden', 'true');
    if (frame) frame.setAttribute('src', 'about:blank');
  });

  document.querySelectorAll('.openx-submenu-btn').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    const target = byId(btn.dataset.target); if (!target) return;
    document.querySelectorAll('.openx-more-subpanel').forEach(x => { if (x !== target) x.classList.add('hidden'); });
    target.classList.toggle('hidden');
  }));

  document.querySelectorAll('[data-layout]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    __OPENX_SCOPE.currentBgPattern = btn.dataset.layout;
    localStorage.setItem('smartboard_bgPattern', __OPENX_SCOPE.currentBgPattern);
    __OPENX_SCOPE.redrawBoard(); hideMore();
    byId('themeLayoutSub')?.classList.add('hidden');
  }));
  document.querySelectorAll('[data-bg]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    __OPENX_SCOPE.currentBgColor = btn.dataset.bg; localStorage.setItem('smartboard_bgColor', __OPENX_SCOPE.currentBgColor);
    __OPENX_SCOPE.updateTheme(__OPENX_SCOPE.currentBgColor); __OPENX_SCOPE.redrawBoard(); hideMore(); byId('themeColorSub')?.classList.add('hidden');
  }));
  byId('moreCustomBg')?.addEventListener('input', e => {
    __OPENX_SCOPE.currentBgColor = e.target.value; localStorage.setItem('smartboard_bgColor', __OPENX_SCOPE.currentBgColor); __OPENX_SCOPE.updateTheme(__OPENX_SCOPE.currentBgColor); __OPENX_SCOPE.redrawBoard();
  });
  const roughToggle = byId('roughBoardToggle');
  const roughPositionOptions = byId('roughBoardPositionOptions');
  const savedRoughPosition = localStorage.getItem('openx_roughBoardPosition') || 'top';
  document.body.dataset.roughBoardPosition = savedRoughPosition;
  if (roughToggle) {
    const initiallyEnabled = localStorage.getItem('openx_roughBoardEnabled') === 'true';
    roughToggle.dataset.enabled = String(initiallyEnabled);
    roughToggle.classList.toggle('active', initiallyEnabled);
    if (roughPositionOptions) roughPositionOptions.hidden = !initiallyEnabled;
    ['roughPageStrip','roughPageRing','roughPagePanel'].forEach(id => { const el=byId(id); if(el) el.style.display = initiallyEnabled ? '' : 'none'; });
  }
  roughToggle?.addEventListener('click', e => {
    e.stopPropagation();
    const next = roughToggle.dataset.enabled !== 'true';
    roughToggle.dataset.enabled = String(next);
    roughToggle.classList.toggle('active', next);
    localStorage.setItem('openx_roughBoardEnabled', String(next));
    if (roughPositionOptions) roughPositionOptions.hidden = !next;
    ['roughPageStrip','roughPageRing','roughPagePanel'].forEach(id => { const el=byId(id); if(el) el.style.display = next ? '' : 'none'; });
    if (!next && typeof __OPENX_SCOPE.setRoughPanelHeight === 'function') __OPENX_SCOPE.setRoughPanelHeight(28, true);
    hideMore();
  });
  roughPositionOptions?.querySelectorAll('[data-rough-position]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    const position = btn.dataset.roughPosition;
    if (!position) return;
    document.body.dataset.roughBoardPosition = position;
    localStorage.setItem('openx_roughBoardPosition', position);
    hideMore();
  }));

  const calcBody = scientific => `
    <div class="openx-calc">${scientific?'<div class="openx-calc-row"><button>sin</button><button>cos</button><button>tan</button><button>√</button></div>':''}
    <input id="openxCalcDisplay" readonly value="0" style="width:100%;box-sizing:border-box;padding:14px;font-size:24px;text-align:right;margin-bottom:10px">
    <div class="openx-calc-grid">${['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=', '+'].map(x=>`<button data-calc="${x}">${x}</button>`).join('')}</div></div>`;
  const utilityMap = {
    planets: ['Planets', '<p>Explore the Solar System.</p><div style="font-size:42px;letter-spacing:10px">☿ ♀ 🌍 ♂ ♃ ♄ ♅ ♆</div>'],
    calculator: ['Calculator', calcBody(false)], scientific: ['Scientific Calculator', calcBody(true)],
    mindmap: ['Mind Map Generator', '<div contenteditable="true" style="min-height:400px; width:100%; border:2px dashed #5d35ff; border-radius:14px; padding:20px; outline:none; font-family:sans-serif; font-size:16px; background:rgba(255,255,255,0.05); color:var(--tb-text);"><h3>Main Topic</h3><ul><li>Subtopic 1</li><li>Subtopic 2</li></ul><br><i>(Type here to map out your ideas...)</i></div>'],
    timer: ['Timer', '<div style="text-align:center"><div id="openxTimerDisplay" style="font-size:64px;font-weight:700">05:00</div><button id="openxTimerStart">Start</button> <button id="openxTimerReset">Reset</button></div>']
  };
  document.querySelectorAll('[data-openx-modal]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation(); const key=btn.dataset.openxModal;
    if (key === 'periodic') { hideMore(); return; } // periodic listener in index.html opens its own modal
    const item=utilityMap[key]; if(item){ showUtility(item[0], item[1]); hideMore(); }
  }));
  byId('openxUtilityModal')?.addEventListener('click', e => {
    if (e.target.classList.contains('openx-utility-close') || e.target === e.currentTarget) e.currentTarget.classList.add('hidden');
    const b=e.target.closest('[data-calc]'); if(b){ const d=byId('openxCalcDisplay'); if(!d)return; const v=b.dataset.calc; if(v==='='){try{d.value=Function('return ('+d.value+')')()}catch(_){d.value='Error'}}else d.value=d.value==='0'?v:d.value+v; }
    if(e.target.id==='openxTimerStart'){ let sec=300, running=true; const d=byId('openxTimerDisplay'); const id=setInterval(()=>{if(!running){clearInterval(id);return} sec--; d.textContent=`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`; if(sec<=0){running=false;clearInterval(id)}},1000); }
    if(e.target.id==='openxTimerReset'){ const d=byId('openxTimerDisplay'); if(d)d.textContent='05:00'; }
  });
})();

// ===== OPENX FINAL MORE UTILITIES: SPORTS + WORKING CALCULATORS + TIMER =====
(() => {
  const byId=id=>document.getElementById(id);
  const hideMore=()=>byId('moreDropdownMenu')?.classList.add('hidden');
  // Rename supplied sports options
  const labels={football:'Football Ground',cricket:'Badminton Court',kabaddi:'Kabaddi Ground',basketball:'Volleyball Court'};
  document.querySelectorAll('[data-layout]').forEach(b=>{if(labels[b.dataset.layout]) b.textContent=labels[b.dataset.layout];});

  function openUtility(title, body){
    const modal=byId('openxUtilityModal'), content=byId('openxUtilityContent');
    if(!modal||!content)return; content.innerHTML=`<div class="openx-final-head"><h2>${title}</h2><button class="openx-utility-close">×</button></div>${body}`; modal.classList.remove('hidden'); hideMore();
  }
  function sportSvg(kind){
    const common='stroke="white" stroke-width="3" fill="none"';
    let marks='';
    if(kind==='football') marks=`<rect x="8%" y="8%" width="84%" height="84%" rx="2" ${common}/><line x1="50%" y1="8%" x2="50%" y2="92%" ${common}/><circle cx="50%" cy="50%" r="12%" ${common}/><circle cx="50%" cy="50%" r="1%" fill="white"/><rect x="8%" y="28%" width="14%" height="44%" ${common}/><rect x="78%" y="28%" width="14%" height="44%" ${common}/>`;
    if(kind==='cricket') marks=`<circle cx="50%" cy="50%" r="38%" ${common}/><rect x="42%" y="28%" width="16%" height="44%" ${common}/><line x1="42%" y1="50%" x2="58%" y2="50%" ${common}/>`;
    if(kind==='kabaddi') marks=`<rect x="8%" y="10%" width="84%" height="80%" ${common}/><line x1="50%" y1="10%" x2="50%" y2="90%" ${common}/><line x1="28%" y1="10%" x2="28%" y2="90%" ${common}/><line x1="72%" y1="10%" x2="72%" y2="90%" ${common}/><line x1="8%" y1="28%" x2="92%" y2="28%" ${common}/><line x1="8%" y1="72%" x2="92%" y2="72%" ${common}/>`;
    if(kind==='basketball') marks=`<rect x="8%" y="10%" width="84%" height="80%" ${common}/><line x1="50%" y1="10%" x2="50%" y2="90%" ${common}/><circle cx="50%" cy="50%" r="12%" ${common}/><line x1="12%" y1="10%" x2="12%" y2="90%" ${common}/><line x1="88%" y1="10%" x2="88%" y2="90%" ${common}/>`;
    return `<div class="openx-sport"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${marks}</svg><div class="openx-sport-label">${labels[kind]}</div></div>`;
  }
  function calcMarkup(scientific){
    const sci=scientific?['sin','cos','tan','√','log','(',')','^']:[];
    const keys=[...sci,'C','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
    return `<div class="openx-calc-final"><input class="openx-final-display" readonly value="0"><div class="openx-final-keypad">${keys.map(k=>`<button data-final-calc="${k}" class="${['+','−','×','÷','^','√','='].includes(k)?'op':''}">${k}</button>`).join('')}</div></div>`;
  }
  function timerMarkup(){return `<div class="openx-timer-final"><label>Minutes <input id="finalTimerInput" type="number" min="1" max="999" value="5"></label><div id="finalTimerDisplay">05:00</div><div><button id="finalTimerStart">Start</button><button id="finalTimerReset">Reset</button></div></div>`;}

  document.querySelectorAll('[data-openx-modal="calculator"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Calculator',calcMarkup(false));},true));
  document.querySelectorAll('[data-openx-modal="scientific"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Scientific Calculator',calcMarkup(true));},true));
  document.querySelectorAll('[data-openx-modal="timer"]').forEach(b=>b.addEventListener('click',e=>{e.stopImmediatePropagation();openUtility('Timer',timerMarkup());},true));

  let timerId=null, timerSeconds=300;
  function updateTimer(){const d=byId('finalTimerDisplay');if(d)d.textContent=`${String(Math.floor(timerSeconds/60)).padStart(2,'0')}:${String(timerSeconds%60).padStart(2,'0')}`;}
  document.addEventListener('click',e=>{
    const sport=e.target.closest('[data-layout]'); if(sport && ['football','cricket','kabaddi','basketball'].includes(sport.dataset.layout)){e.stopImmediatePropagation();openUtility(labels[sport.dataset.layout],sportSvg(sport.dataset.layout)); return;}
    const k=e.target.closest('[data-final-calc]'); if(k){const d=document.querySelector('.openx-final-display'); if(!d)return; let v=k.dataset.finalCalc, cur=d.value;
      if(v==='C'){d.value='0';return;} if(v==='±'){if(cur!=='0')d.value=String(-Number(cur));return;} if(v==='='){try{let ex=cur.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/√/g,'Math.sqrt').replace(/sin\(/g,'Math.sin(').replace(/cos\(/g,'Math.cos(').replace(/tan\(/g,'Math.tan(').replace(/log\(/g,'Math.log10(').replace(/\^/g,'**'); let r=Function('"use strict";return ('+ex+')')(); d.value=Number.isFinite(r)?String(r):'Error';}catch(_){d.value='Error';}return;}
      if(v==='%'){d.value=String(Number(cur)/100);return;} if(['sin','cos','tan','log'].includes(v)){d.value=cur==='0'?v+'(':cur+v+'(';return;} if(v==='√'){d.value=cur==='0'?'√(':cur+'√(';return;} d.value=(cur==='0'||cur==='Error')?(v==='.'?'0.':v):cur+v; return;
    }
    if(e.target.id==='finalTimerStart'){const inp=byId('finalTimerInput'); const btn=e.target; if(!timerId && timerSeconds===300 && inp) timerSeconds=Math.max(1,Number(inp.value)||5)*60; if(timerId){clearInterval(timerId);timerId=null;btn.textContent='Resume';return; } btn.textContent='Pause';timerId=setInterval(()=>{timerSeconds--;updateTimer();if(timerSeconds<=0){clearInterval(timerId);timerId=null;timerSeconds=0;btn.textContent='Start';}},1000);return;}
    if(e.target.id==='finalTimerReset'){if(timerId){clearInterval(timerId);timerId=null;} const inp=byId('finalTimerInput');timerSeconds=Math.max(1,Number(inp?.value)||5)*60;updateTimer();const b=byId('finalTimerStart');if(b)b.textContent='Start';return;}
    if(e.target.closest('.openx-utility-close')){if(timerId){clearInterval(timerId);timerId=null;}byId('openxUtilityModal')?.classList.add('hidden');}
  },true);
})();


// ===== OPENX FINAL EXACT UI INTEGRATION OVERRIDE =====
(() => {
  const EXACT = {
  "calculator": "PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4KPGhlYWQ+CiAgICA8bWV0YSBjaGFyc2V0PSJVVEYtOCI+CiAgICA8bWV0YSBuYW1lPSJ2aWV3cG9ydCIgY29udGVudD0id2lkdGg9ZGV2aWNlLXdpZHRoLCBpbml0aWFsLXNjYWxlPTEuMCI+CiAgICA8dGl0bGU+M0QgTWV0YWxsaWMgU3RhbmRhcmQgQ2FsY3VsYXRvcjwvdGl0bGU+CiAgICA8c3R5bGU+CiAgICAgICAgQGltcG9ydCB1cmwoJ2h0dHBzOi8vZm9udHMuZ29vZ2xlYXBpcy5jb20vY3NzMj9mYW1pbHk9SW50ZXI6d2dodEA0MDA7NjAwOzcwMCZkaXNwbGF5PXN3YXAnKTsKCiAgICAgICAgKiB7CiAgICAgICAgICAgIGJveC1zaXppbmc6IGJvcmRlci1ib3g7CiAgICAgICAgICAgIG1hcmdpbjogMDsKICAgICAgICAgICAgcGFkZGluZzogMDsKICAgICAgICAgICAgZm9udC1mYW1pbHk6ICdJbnRlcicsIC1hcHBsZS1zeXN0ZW0sIHNhbnMtc2VyaWY7CiAgICAgICAgfQoKICAgICAgICBib2R5IHsKICAgICAgICAgICAgZGlzcGxheTogZmxleDsKICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7CiAgICAgICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7CiAgICAgICAgICAgIG1pbi1oZWlnaHQ6IDEwMHZoOwogICAgICAgICAgICBiYWNrZ3JvdW5kOiAjMTIxNTE5OwogICAgICAgICAgICBjb2xvcjogI2ZmZjsKICAgICAgICB9CgogICAgICAgIC8qIFRpdGFuaXVtIEdyZXkgTWV0YWxsaWMgQm9keSAqLwogICAgICAgIC5jYWxjdWxhdG9yIHsKICAgICAgICAgICAgd2lkdGg6IDM0MHB4OwogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTY1ZGVnLCAjM2Q0MzRkIDAlLCAjMmEyZTM2IDUwJSwgIzFlMjEyNiAxMDAlKTsKICAgICAgICAgICAgcGFkZGluZzogMjRweDsKICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMjhweDsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDMwcHggNjBweCByZ2JhKDAsIDAsIDAsIDAuNyksCiAgICAgICAgICAgICAgICBpbnNldCAwIDFweCAycHggcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjI1KSwKICAgICAgICAgICAgICAgIGluc2V0IDAgLTJweCA0cHggcmdiYSgwLCAwLCAwLCAwLjgpOwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjNGE1MTVkOwogICAgICAgICAgICBwb3NpdGlvbjogcmVsYXRpdmU7CiAgICAgICAgfQoKICAgICAgICAuaGVhZGVyIHsKICAgICAgICAgICAgZGlzcGxheTogZmxleDsKICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuOwogICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyOwogICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAyMHB4OwogICAgICAgICAgICBwYWRkaW5nOiAwIDRweDsKICAgICAgICB9CgogICAgICAgIC5oZWFkZXIgaDIgewogICAgICAgICAgICBmb250LXNpemU6IDAuOTVyZW07CiAgICAgICAgICAgIGNvbG9yOiAjOTRhM2I4OwogICAgICAgICAgICBmb250LXdlaWdodDogNjAwOwogICAgICAgICAgICBsZXR0ZXItc3BhY2luZzogMC44cHg7CiAgICAgICAgIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7CiAgICAgICAgfQoKICAgICAgICAuY2xvc2UtYnRuIHsKICAgICAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7CiAgICAgICAgICAgIGJvcmRlcjogbm9uZTsKICAgICAgICAgICAgZm9udC1zaXplOiAxLjRyZW07CiAgICAgICAgICAgIGNvbG9yOiAjNjQ3NDhiOwogICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7CiAgICAgICAgIHRyYW5zaXRpb246IGNvbG9yIDAuMnMgZWFzZTsKICAgICAgICB9CgogICAgICAgIC5jbG9zZS1idG46aG92ZXIgewogICAgICAgICAgICBjb2xvcjogI2VmNDQ0NDsKICAgICAgICB9CgogICAgICAgIC8qIEN5YmVycHVuayBJbnNldCBEaXNwbGF5ICovCiAgICAgICAgLmRpc3BsYXkgewogICAgICAgICAgICB3aWR0aDogMTAwJTsKICAgICAgICAgICAgaGVpZ2h0OiA4NXB4OwogICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAyMnB4OwogICAgICAgICAgICBiYWNrZ3JvdW5kOiAjMGQxMTE3OwogICAgICAgICAgICBib3JkZXItcmFkaXVzOiAxNnB4OwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjMjEyNjJkOwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIGluc2V0IDAgNnB4IDEycHggcmdiYSgwLCAwLCAwLCAwLjgpLAogICAgICAgICAgICAgICAgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOCk7CiAgICAgICAgICAgIGRpc3BsYXk6IGZsZXg7CiAgICAgICAgICAgIGFsaWduLWl0ZW1zOiBmbGV4LWVuZDsKICAgICAgICAgICAgcG9zaXRpb246IHJlbGF0aXZlOwogICAgICAgICAgICBvdmVyZmxvdzogaGlkZGVuOwogICAgICAgIH0KCiAgICAgICAgLmRpc3BsYXkgaW5wdXQgewogICAgICAgICAgICB3aWR0aDogMTAwJTsKICAgICAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7CiAgICAgICAgICAgIGJvcmRlcjogbm9uZTsKICAgICAgICAgICAgb3V0bGluZTogbm9uZTsKICAgICAgICAgICAgdGV4dC1hbGlnbjogcmlnaHQ7CiAgICAgICAgICAgIHBhZGRpbmc6IDE2cHggMjBweDsKICAgICAgICAgICAgZm9udC1zaXplOiAyLjVyZW07CiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7CiAgICAgICAgICAgIGNvbG9yOiAjMzhiZGY4OwogICAgICAgICAgICB0ZXh0LXNoYWRvdzogMCAwIDEycHggcmdiYSg1NiwgMTg5LCAyNDgsIDAuNCk7CiAgICAgICAgIGxldHRlci1zcGFjaW5nOiAxcHg7CiAgICAgICAgfQoKICAgICAgICAvKiA0LUNvbHVtbiBLZXlwYWQgTGF5b3V0ICovCiAgICAgICAgLmtleXBhZCB7CiAgICAgICAgICAgIGRpc3BsYXk6IGdyaWQ7CiAgICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KDQsIDFmcik7CiAgICAgICAgIGdhcDogMTJweDsKICAgICAgICB9CgogICAgICAgIGJ1dHRvbiB7CiAgICAgICAgICAgIGhlaWdodDogNThweDsKICAgICAgICAgICAgYm9yZGVyOiBub25lOwogICAgICAgICAgICBib3JkZXItcmFkaXVzOiAxNHB4OwogICAgICAgICAgICBmb250LXNpemU6IDEuMTVyZW07CiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7CiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjsKICAgICAgICAgICAgcG9zaXRpb246IHJlbGF0aXZlOwogICAgICAgICAgICB0cmFuc2l0aW9uOiBhbGwgMC4xcyBlYXNlOwogICAgICAgICAgICB1c2VyLXNlbGVjdDogbm9uZTsKICAgICAgICB9CgogICAgICAgIC8qIFN0YW5kYXJkIE51bWJlciBLZXlzIChEYXJrIE1ldGFsbGljKSAqLwogICAgICAgIC5idG4tbnVtIHsKICAgICAgICAgICAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDE0NWRlZywgIzMzMzg0MiwgIzIzMjcyZSk7CiAgICAgICAgICAgIGNvbG9yOiAjZjFmNWY5OwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIDAgNHB4IDAgIzE2MTgxZCwKICAgICAgICAgICAgICAgIDAgNXB4IDEwcHggcmdiYSgwLCAwLCAwLCAwLjQpLAogICAgICAgICAgICAgICAgaW5zZXQgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4xNSk7CiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICMzYjQyNGU7CiAgICAgICAgfQoKICAgICAgICAuYnRuLW51bTphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMTYxODFkLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC42KTsKICAgICAgICB9CgogICAgICAgIC8qIEZ1bmN0aW9uL1V0aWxpdHkgS2V5cyAoKy8tLCAlKSAqLwogICAgICAgIC5idG4tdXRpbCB7CiAgICAgICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxNDVkZWcsICMxZTI5M2IsICMwZjE3MmEpOwogICAgICAgICAgICBjb2xvcjogIzM4YmRmODsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDRweCAwICMwODBkMWEsCiAgICAgICAgICAgICAgICAwIDVweCAxMHB4IHJnYmEoMCwgMCwgMCwgMC40KSwKICAgICAgICAgICAgICAgIGluc2V0IDAgMXB4IDFweCByZ2JhKDU2LCAxODksIDI0OCwgMC4yKTsKICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgIzFlM2E1ZjsKICAgICAgICB9CgogICAgICAgIC5idG4tdXRpbDphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMDgwZDFhLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC44KTsKICAgICAgICB9CgogICAgICAgIC8qIE9wZXJhdG9yIEtleXMgKE1ldGFsbGljIEFtYmVyKSAqLwogICAgICAgIC5idG4tb3AgewogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCAjZjk3MzE2LCAjZWE1ODBjKTsKICAgICAgICAgICAgY29sb3I6ICNmZmZmZmY7CiAgICAgICAgICAgIGJveC1zaGFkb3c6IAogICAgICAgICAgICAgICAgMCA0cHggMCAjOWEzNDEyLAogICAgICAgICAgICAgICAgMCA1cHggMTJweCByZ2JhKDI0OSwgMTE1LCAyMiwgMC4zKSwKICAgICAgICAgICAgICAgIGluc2V0IDAgMXB4IDFweCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuNCk7CiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNmYjkyM2M7CiAgICAgICAgICAgIGZvbnQtc2l6ZTogMS4zcmVtOwogICAgICAg fQoKICAgICAgICAuYnRuLW9wOmFjdGl2ZSB7CiAgICAgICAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSg0cHgpOwogICAgICAgICAgICBib3gtc2hhZG93OiAKICAgICAgICAgICAgICAgIDAgMCAwICM5YTM0MTIsCiAgICAgICAgICAgICAgICBpbnNldCAwIDJweCA0cHggcmdiYSgwLCAwLCAwLCAwLjQpOwogICAgICAgIH0KCiAgICAgICAgLyogRXF1YWxzIEtleSAoRWxlY3RyaWMgQmx1ZSApICovCiAgICAgICAgLmJ0bi1lcXVhbHMgewogICAgICAgICAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTQ1ZGVnLCAjMDI4NGM3LCAjMDM2OWExKTsKICAgICAgICAgICAgY29sb3I6ICNmZmZmZmY7CiAgICAgICAgICAgIGJveC1zaGFkb3c6IAogICAgICAgICAgICAgICAgMCA0cHggMCAjMDc1OTg1LAogICAgICAgICAgICAgICAgMCA1cHggMTJweCByZ2JhKDIsIDEzMiwgMTk5LCAwLjMpLAogICAgICAgICAgICAgICAgaW5zZXQgMCAxcHggMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC40KTsKICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgIzM4YmRmODsKICAgICAgICAgICAgZm9udC1zaXplOiAxLjNyZW07CiAgICAgICAgfQoKICAgICAgICAuYnRuLWVxdWFsczphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjMDc1OTg1LAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC40KTsKICAgICAgICB9CgogICAgICAgIC8qIENsZWFyIEtleSAoQ3JpbXNvbiBBY2NlbnQpICovCiAgICAgICAgLmJ0bi1jbGVhciB7CiAgICAgICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxNDVkZWcsICNlZjQ0NDQsICNkYzI2MjYpOwogICAgICAgICAgICBjb2xvcjogI2ZmZmZmZjsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDRweCAwICM5OTFiMWIsCiAgICAgICAgICAgICAgICAwIDVweCAxMnB4IHJnYmEoMjM5LCA2OCwgNjgsIDAuMyksCiAgICAgICAgICAgICAgICBpbnNldCAwIDFweCAxcHggcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjQpOwogICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjZjg3MTcxOwogICAgICAgIH0KCiAgICAgICAgLmJ0bi1jbGVhcjphY3RpdmUgewogICAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoNHB4KTsKICAgICAgICAgICAgYm94LXNoYWRvdzogCiAgICAgICAgICAgICAgICAwIDAgMCAjOTkxYjFiLAogICAgICAgICAgICAgICAgaW5zZXQgMCAycHggNHB4IHJnYmEoMCwgMCwgMCwgMC40KTsKICAgICAgICB9CgogICAgICAgIC8qIERvdWJsZS13aWR0aCBaZXJvIEtleSAqLwogICAgICAgIC5zcGFuLTIgewogICAgICAgICAgICBncmlkLWNvbHVtbjogc3BhbiAyOwogICAgICAgIH0KICAgIDwvc3R5bGU+CjwvaGVhZD4KPGJvZHk+CgogICAgPGRpdiBjbGFzcz0iY2FsY3VsYXRvciI+CiAgICAgICAgPGRpdiBjbGFzcz0iaGVhZGVyIj4KICAgICAgICAgICAgJCgyPlNjaWVudGlmaWMgQ2FsY3VsYXRvcjwvaDI+CiAgICAgICAgICAgIDxidXR0b24gY2xhc3M9ImNsb3NlLWJ0biI+JnRpbWVzOzwvYnV0dG9uPgogICAgICAgIDwvZGl2PgogICAgICAgIAogICAgICAgIDxkaXYgY2xhc3M9ImRpc3BsYXkiPgogICAgICAgICAgICA8aW5wdXQgdHlwZT0idGV4dCIgcmVhZG9ubHkgdmFsdWU9IjAiPgogICAgICAgIDwvZGl2PgoKICAgICAgICA8ZGl2IGNsYXNzPSJrZXlwYWQiPgogICAgICAgICAgICA<button class=\"btn-clear\">C</button><button class=\"btn-util\" data-action=\"backspace\" title=\"Backspace\">⌫</button><button class=\"btn-util\">%</button><button class=\"btn-op\">&divide;</button><button class=\"btn-num\">7</button><button class=\"btn-num\">8</button><button class=\"btn-num\">9</button><button class=\"btn-op\">&times;</button><button class=\"btn-num\">4</button><button class=\"btn-num\">5</button><button class=\"btn-num\">6</button><button class=\"btn-op\">&minus;</button><button class=\"btn-num\">1</button><button class=\"btn-num\">2</button><button class=\"btn-num\">3</button><button class=\"btn-op\">+</button><button class=\"btn-num span-2\">0</button><button class=\"btn-num\">.</button><button class=\"btn-equals\">=</button></div></div><script>document.addEventListener('DOMContentLoaded',()=>{const display=document.querySelector('.display input')||document.querySelector('input');document.querySelectorAll('[data-action=\"backspace\"]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(!display)return;const v=display.value==='0'?'':String(display.value||'');display.value=v.slice(0,-1)||'0';},true));});</script></body></html>",
  "scientific": "PCFET0NUWVBFIGh0bWw+CjxodG1sIGxhbmc9ImVuIj4K...="
  };
})();

// ===== 3-LINE MAIN MENU CLICK FIX =====
const mainMenuBtn = document.getElementById('btnMainMenu');
const mainMenuDropdown = document.getElementById('mainMenuDropdown');

if (mainMenuBtn && mainMenuDropdown) {
  mainMenuBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    mainMenuDropdown.classList.toggle('hidden');
  });
}

document.addEventListener('click', (e) => {
  if (mainMenuDropdown && !mainMenuDropdown.contains(e.target) && mainMenuBtn && !mainMenuBtn.contains(e.target)) {
    mainMenuDropdown.classList.add('hidden');
  }
});

const directExitBtn = document.getElementById('btnDirectExit');
if (directExitBtn) {
  directExitBtn.onclick = () => {
    if (confirm("Are you sure you want to exit the Smartboard?")) {
      window.close();
      if (navigator.app && navigator.app.exitApp) {
        navigator.app.exitApp();
      } else {
        alert("Please close this tab or window to exit.");
      }
    }
  };
}
// =========================================================
// OPENX FLOATING UTILITIES — FINAL OVERRIDE
// Independent, draggable, resizable windows with minimize/close
// =========================================================
(() => {
  let zIndex = 10000030;
  let cascade = 0;

  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const bringToFront = el => { el.style.zIndex = ++zIndex; };

  function evaluate(expr) {
    let ex = String(expr || '0')
      .replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
      .replace(/π/g, 'Math.PI').replace(/\^/g, '**')
      .replace(/√\(/g, 'Math.sqrt(')
      .replace(/sin\(/g, 'Math.sin(').replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(').replace(/log\(/g, 'Math.log10(');
    return Function('"use strict"; return (' + ex + ')')();
  }

  function calculatorBody(scientific) {
    const scientificKeys = scientific ? ['sin','cos','tan','log','√','(',')','^','π','e'] : [];
    const keys = [...scientificKeys, 'C','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
    return `<input class="openx-float-display" readonly value="0"><div class="openx-float-keypad">${keys.map(k => `<button type="button" data-key="${esc(k)}" class="${['÷','×','−','+','^','√'].includes(k)?'op':''} ${k==='='?'eq':''} ${k==='C'?'danger':''} ${k==='⌫'?'backspace':''}">${k}</button>`).join('')}</div>`;
  }

  function timerBody() {
    return `<div class="openx-timer-body"><label>Minutes<br><input class="openx-timer-input" type="number" min="1" max="999" value="5"></label><div class="openx-timer-display">05:00</div><div class="openx-timer-controls"><button type="button" data-timer="start">Start</button><button type="button" data-timer="reset">Reset</button></div></div>`;
  }

  function createWindow(type) {
    const isScientific = type === 'scientific';
    const title = type === 'calculator' ? 'Calculator' : isScientific ? 'Scientific Calculator' : 'Timer';
    const win = document.createElement('section');
    win.className = `openx-floating-utility ${isScientific ? 'scientific' : ''} ${type === 'timer' ? 'timer' : ''}`;
    const offset = (cascade++ % 7) * 28;
    win.style.left = `${Math.max(16, 90 + offset)}px`;
    win.style.top = `${Math.max(16, 90 + offset)}px`;
    if (isScientific) win.style.width = '430px';
    if (type === 'timer') { win.style.width = '360px'; win.style.height = '330px'; }
    win.innerHTML = `<div class="openx-floating-header"><span class="openx-floating-title">${title}</span><div class="openx-floating-controls"><button type="button" class="openx-float-min" title="Minimize">−</button><button type="button" class="openx-float-close" title="Close">×</button></div></div><div class="openx-floating-body">${type === 'timer' ? timerBody() : calculatorBody(isScientific)}</div>`;
    document.body.appendChild(win);
    bringToFront(win);

    win.addEventListener('pointerdown', () => bringToFront(win), true);
    installDrag(win);
    win.querySelector('.openx-float-close').addEventListener('click', () => win.remove());
    win.querySelector('.openx-float-min').addEventListener('click', e => {
      e.stopPropagation();
      const minimized = win.classList.toggle('is-minimized');
      e.currentTarget.textContent = minimized ? '+' : '−';
      e.currentTarget.title = minimized ? 'Restore' : 'Minimize';
    });

    if (type === 'timer') installTimer(win); else installCalculator(win);
    return win;
  }

  function installDrag(win) {
    const header = win.querySelector('.openx-floating-header');
    let startX, startY, baseX, baseY, dragging = false;
    header.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragging = true; bringToFront(win);
      const r = win.getBoundingClientRect(); startX = e.clientX; startY = e.clientY; baseX = r.left; baseY = r.top;
      header.setPointerCapture?.(e.pointerId); e.preventDefault();
    });
    header.addEventListener('pointermove', e => {
      if (!dragging) return;
      const maxX = Math.max(0, window.innerWidth - Math.min(win.offsetWidth, 80));
      const maxY = Math.max(0, window.innerHeight - 46);
      win.style.left = `${Math.min(maxX, Math.max(0, baseX + e.clientX - startX))}px`;
      win.style.top = `${Math.min(maxY, Math.max(0, baseY + e.clientY - startY))}px`;
    });
    const stop = e => { dragging = false; try { header.releasePointerCapture?.(e.pointerId); } catch(_) {} };
    header.addEventListener('pointerup', stop); header.addEventListener('pointercancel', stop);
  }

  function installCalculator(win) {
    const display = win.querySelector('.openx-float-display');
    win.querySelector('.openx-float-keypad').addEventListener('click', e => {
      const btn = e.target.closest('[data-key]'); if (!btn) return;
      const k = btn.dataset.key; let cur = display.value;
      if (k === 'C') { display.value = '0'; return; }
      if (k === '⌫') { display.value = (cur === 'Error' ? '' : cur).slice(0, -1) || '0'; return; }
      if (k === '=') { try { const result = evaluate(cur); display.value = Number.isFinite(result) ? String(result) : 'Error'; } catch (_) { display.value = 'Error'; } return; }
      if (k === '±') { display.value = cur !== '0' ? String(-Number(cur)) : cur; return; }
      if (k === '%') { display.value = cur === 'Error' ? '0' : String(Number(cur) / 100); return; }
      if (['sin','cos','tan','log'].includes(k)) { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + k + '('; return; }
      if (k === '√') { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + '√('; return; }
      if (k === 'e') { display.value = (cur === '0' || cur === 'Error' ? '' : cur) + 'Math.E'; return; }
      display.value = (cur === '0' || cur === 'Error') ? (k === '.' ? '0.' : k) : cur + k;
    });
  }

  function installTimer(win) {
    const input = win.querySelector('.openx-timer-input');
    const display = win.querySelector('.openx-timer-display');
    const start = win.querySelector('[data-timer="start"]');
    let seconds = 300, interval = null;
    const update = () => display.textContent = `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(seconds % 60).padStart(2,'0')}`;
    const reset = () => { if (interval) clearInterval(interval); interval = null; seconds = Math.max(1, Number(input.value) || 5) * 60; update(); start.textContent = 'Start'; };
    win.querySelector('[data-timer="reset"]').addEventListener('click', reset);
    input.addEventListener('change', () => { if (!interval) reset(); });
    start.addEventListener('click', () => {
      if (interval) { clearInterval(interval); interval = null; start.textContent = 'Resume'; return; }
      if (seconds <= 0) reset();
      start.textContent = 'Pause';
      interval = setInterval(() => { seconds--; update(); if (seconds <= 0) { clearInterval(interval); interval = null; seconds = 0; start.textContent = 'Start'; } }, 1000);
    });
    win.querySelector('.openx-float-close').addEventListener('click', () => { if (interval) clearInterval(interval); });
  }

  function activateButtons() {
    const mapping = { calculator: 'calculator', scientific: 'scientific', timer: 'timer' };

    // Clone the three menu buttons to remove every old click handler that was
    // attached by the previous modal/iframe implementations.
    document.querySelectorAll('[data-openx-modal]').forEach(btn => {
      const type = mapping[btn.dataset.openxModal];
      if (!type) return;

      const clean = btn.cloneNode(true);
      clean.removeAttribute('data-openx-modal');
      clean.dataset.openxUtility = type;
      clean.dataset.openxFloatingBound = '1';
      btn.replaceWith(clean);
    });

    // One delegated handler guarantees Calculator, Scientific Calculator and
    // Timer all use the same floating-window system.
    if (!document.documentElement.dataset.openxFloatingDelegated) {
      document.documentElement.dataset.openxFloatingDelegated = '1';
      document.addEventListener('click', e => {
        const btn = e.target.closest('[data-openx-utility]');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        document.getElementById('moreDropdownMenu')?.classList.add('hidden');
        createWindow(btn.dataset.openxUtility);
      }, true);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', activateButtons, { once:true });
  else activateButtons();
})();


// =========================================================
// OPENX INTERACTIVE MIND MAP — FLOATING WORKSPACE
// =========================================================
(() => {
  let mindMapZ = 10000080;
  let mapCounter = 0;

  function openMindMap() {
    const existing = document.createElement('section');
    const id = `openxMindMap${++mapCounter}`;
    existing.id = id;
    existing.className = 'openx-mindmap-window';
    existing.style.left = `${Math.max(18, 60 + (mapCounter * 18) % 180)}px`;
    existing.style.top = `${Math.max(18, 55 + (mapCounter * 14) % 120)}px`;
    existing.style.zIndex = ++mindMapZ;

    existing.innerHTML = `
      <header class="openx-mindmap-header">
        <div class="openx-mindmap-title">⌘ Mind Map</div>
        <div class="openx-mindmap-actions">
          <button type="button" data-mm-action="add" title="Add child">＋</button>
          <button type="button" data-mm-action="delete" title="Delete selected">🗑</button>
          <button type="button" data-mm-action="min" title="Minimize">−</button>
          <button type="button" data-mm-action="close" title="Close">×</button>
        </div>
      </header>
      <div class="openx-mindmap-toolbar">
        <button type="button" data-mm-action="add">＋ Add Branch</button>
        <span class="openx-mindmap-hint">Select a node • drag to move • double-click text to edit</span>
      </div>
      <div class="openx-mindmap-canvas">
        <svg class="openx-mindmap-lines" aria-hidden="true"></svg>
        <div class="openx-mindmap-node openx-mindmap-root" data-node="root" contenteditable="false" style="left:44%;top:42%">Main Topic</div>
      </div>
    `;
    document.body.appendChild(existing);
    setupMindMap(existing);
    return existing;
  }

  function setupMindMap(win) {
    const header = win.querySelector('.openx-mindmap-header');
    const canvas = win.querySelector('.openx-mindmap-canvas');
    const svg = win.querySelector('.openx-mindmap-lines');
    const nodes = new Map();
    const children = new Map([['root', new Set()]]);
    let selectedId = 'root';
    let nextNode = 0;

    function bringFront() { win.style.zIndex = ++mindMapZ; }

    function nodeEl(id) { return nodes.get(id) || win.querySelector(`[data-node="${id}"]`); }

    function initNode(el, parentId = null) {
      const id = el.dataset.node;
      nodes.set(id, el);
      if (!children.has(id)) children.set(id, new Set());
      if (parentId) children.get(parentId).add(id);
      el.dataset.parent = parentId || '';

      el.addEventListener('pointerdown', e => {
        if (e.target.closest('.openx-mindmap-handle')) return;
        if (el.isContentEditable) return;
        e.stopPropagation();
        select(id);
        bringFront();
        const rect = el.getBoundingClientRect();
        const cRect = canvas.getBoundingClientRect();
        const dx = e.clientX - rect.left;
        const dy = e.clientY - rect.top;
        let dragging = true;
        el.setPointerCapture?.(e.pointerId);

        const move = ev => {
          if (!dragging) return;
          const x = Math.max(0, Math.min(canvas.clientWidth - el.offsetWidth, ev.clientX - cRect.left - dx));
          const y = Math.max(0, Math.min(canvas.clientHeight - el.offsetHeight, ev.clientY - cRect.top - dy));
          el.style.left = `${x}px`;
          el.style.top = `${y}px`;
          drawLines();
        };
        const stop = ev => {
          dragging = false;
          try { el.releasePointerCapture?.(ev.pointerId); } catch (_) {}
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerup', stop);
          el.removeEventListener('pointercancel', stop);
        };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerup', stop);
        el.addEventListener('pointercancel', stop);
      });

      el.addEventListener('dblclick', e => {
        e.stopPropagation();
        select(id);
        el.contentEditable = 'true';
        el.focus();
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel.removeAllRanges(); sel.addRange(range);
      });

      el.addEventListener('blur', () => {
        el.contentEditable = 'false';
        if (!el.textContent.trim()) el.textContent = 'New Idea';
        drawLines();
      });

      el.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); el.blur(); }
        if (e.key === 'Escape') { e.preventDefault(); el.blur(); }
      });

      return el;
    }

    initNode(nodeEl('root'));

    function select(id) {
      selectedId = id;
      win.querySelectorAll('.openx-mindmap-node').forEach(n => n.classList.toggle('is-selected', n.dataset.node === id));
      renderHandles();
    }

    function renderHandles() {
      win.querySelectorAll('.openx-mindmap-handle').forEach(h => h.remove());
      const el = nodeEl(selectedId);
      if (!el) return;
      ['left','right','top','bottom'].forEach(side => {
        const h = document.createElement('button');
        h.type = 'button';
        h.className = `openx-mindmap-handle ${side}`;
        h.title = 'Add connected idea';
        h.dataset.mmHandle = side;
        h.textContent = '+';
        h.addEventListener('pointerdown', e => e.stopPropagation());
        h.addEventListener('click', e => {
          e.stopPropagation();
          addChild(selectedId, side);
        });
        el.appendChild(h);
      });
    }

    function addChild(parentId = selectedId, side = 'right') {
      const parent = nodeEl(parentId);
      if (!parent) return;
      const id = `n${++nextNode}`;
      const n = document.createElement('div');
      n.className = 'openx-mindmap-node';
      n.dataset.node = id;
      n.contentEditable = 'false';
      n.textContent = 'New Idea';

      const x = parent.offsetLeft, y = parent.offsetTop;
      const gap = 180;
      const positions = {
        right: [x + parent.offsetWidth + gap, y],
        left: [x - gap - 120, y],
        top: [x, y - 105],
        bottom: [x, y + 105]
      };
      const [px, py] = positions[side] || positions.right;
      n.style.left = `${Math.max(10, Math.min(canvas.clientWidth - 135, px))}px`;
      n.style.top = `${Math.max(10, Math.min(canvas.clientHeight - 60, py))}px`;
      canvas.appendChild(n);
      initNode(n, parentId);
      select(id);
      drawLines();

      requestAnimationFrame(() => {
        n.contentEditable = 'true';
        n.focus();
        const range = document.createRange(); range.selectNodeContents(n); range.collapse(false);
        const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      });
    }

    function deleteBranch(id = selectedId) {
      if (id === 'root') return;
      const removeTree = nodeId => {
        [...(children.get(nodeId) || [])].forEach(removeTree);
        const parentId = nodeEl(nodeId)?.dataset.parent;
        if (parentId) children.get(parentId)?.delete(nodeId);
        nodeEl(nodeId)?.remove();
        nodes.delete(nodeId);
        children.delete(nodeId);
      };
      const parent = nodeEl(id)?.dataset.parent || 'root';
      removeTree(id);
      select(parent);
      drawLines();
    }

    function anchor(el) {
      return {
        x: el.offsetLeft + el.offsetWidth / 2,
        y: el.offsetTop + el.offsetHeight / 2
      };
    }

    function drawLines() {
      svg.setAttribute('viewBox', `0 0 ${canvas.clientWidth} ${canvas.clientHeight}`);
      svg.innerHTML = '';
      nodes.forEach((el, id) => {
        const parentId = el.dataset.parent;
        if (!parentId) return;
        const parent = nodeEl(parentId);
        if (!parent) return;
        const a = anchor(parent), b = anchor(el);
        const dx = Math.max(70, Math.abs(b.x - a.x) * 0.5);
        const dir = b.x >= a.x ? 1 : -1;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', 'openx-mindmap-path');
        path.setAttribute('d', `M ${a.x} ${a.y} C ${a.x + dx * dir} ${a.y}, ${b.x - dx * dir} ${b.y}, ${b.x} ${b.y}`);
        svg.appendChild(path);
      });
    }

    canvas.addEventListener('pointerdown', () => {
      win.querySelectorAll('.openx-mindmap-node').forEach(n => n.classList.remove('is-selected'));
      win.querySelectorAll('.openx-mindmap-handle').forEach(h => h.remove());
    });

    win.addEventListener('pointerdown', bringFront);
    win.querySelectorAll('[data-mm-action="add"]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); addChild(selectedId, 'right');
    }));
    win.querySelector('[data-mm-action="delete"]').addEventListener('click', () => deleteBranch());
    win.querySelector('[data-mm-action="close"]').addEventListener('click', () => win.remove());
    win.querySelector('[data-mm-action="min"]').addEventListener('click', e => {
      const min = win.classList.toggle('is-minimized');
      e.currentTarget.textContent = min ? '+' : '−';
    });

    // Drag whole mind map window using its header.
    let dragging = false, sx = 0, sy = 0, bx = 0, by = 0;
    header.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      bringFront(); dragging = true;
      const r = win.getBoundingClientRect();
      sx = e.clientX; sy = e.clientY; bx = r.left; by = r.top;
      header.setPointerCapture?.(e.pointerId);
    });
    header.addEventListener('pointermove', e => {
      if (!dragging) return;
      win.style.left = `${Math.max(0, bx + e.clientX - sx)}px`;
      win.style.top = `${Math.max(0, by + e.clientY - sy)}px`;
    });
    const stop = () => { dragging = false; };
    header.addEventListener('pointerup', stop);
    header.addEventListener('pointercancel', stop);

    new ResizeObserver(drawLines).observe(canvas);
    window.addEventListener('resize', drawLines);
    select('root');
    requestAnimationFrame(drawLines);
  }

  function activateMindMap() {
    document.querySelectorAll('[data-openx-modal="mindmap"]').forEach(btn => {
      const clean = btn.cloneNode(true);
      clean.removeAttribute('data-openx-modal');
      clean.dataset.openxMindmap = '1';
      btn.replaceWith(clean);
    });

    if (!document.documentElement.dataset.openxMindmapDelegated) {
      document.documentElement.dataset.openxMindmapDelegated = '1';
      document.addEventListener('click', e => {
        const btn = e.target.closest('[data-openx-mindmap]');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        document.getElementById('moreDropdownMenu')?.classList.add('hidden');
        openMindMap();
      }, true);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', activateMindMap, {once:true});
  else activateMindMap();
})();





// ==========================================
// OPENX AI CHATBOT - GROQ INTEGRATION
// ==========================================
async function askOpenXAI(message) {
  // Pointing to your local Groq Express server
 const endpoint = 'https://openx-ai-backend.onrender.com/api/chat';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  // ...

  let data = {};
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) {
    throw new Error(data.error || `AI request failed (${response.status})`);
  }
  if (!data.reply) throw new Error('Invalid AI response');
  return data.reply;
}


// =========================================================
// OPENX IMPORT / EXPORT / THEME FINAL WORKING PATCH
// Keeps the existing OpenX buttons and menu UI unchanged.
// =========================================================
(() => {
  const byId = id => document.getElementById(id);
  const closeMainMenu = () => byId('mainMenuDropdown')?.classList.add('hidden');
  const showBusy = (on, text = 'Processing... Please wait.') => {
    const loader = byId('export-loader');
    if (!loader) return;
    loader.style.display = on ? 'flex' : 'none';
    const node = loader.childNodes[3];
    if (node && node.nodeType === Node.TEXT_NODE) node.textContent = `\n    ${text}\n    `;
  };

  function addImageShapeFromDataUrl(src, width, height, offsetIndex = 0) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const maxW = Math.max(220, Math.min(700, window.innerWidth * 0.62));
        const maxH = Math.max(180, Math.min(520, window.innerHeight * 0.62));
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(20, img.width * scale);
        const h = Math.max(20, img.height * scale);
        __OPENX_SCOPE.shapes.push({
          tool: 'image', imgObj: img, imgSrc: src,
          x: Math.max(20, window.innerWidth / 2 - w / 2 + (offsetIndex % 5) * 24),
          y: Math.max(20, window.innerHeight / 2 - h / 2 + (offsetIndex % 5) * 24),
          w, h
        });
        resolve();
      };
      img.onerror = () => reject(new Error('Unable to load imported image.'));
      img.src = src;
    });
  }

  function pageHasContent(page) {
    return !!(page && Array.isArray(page.shapes) && page.shapes.length);
  }

  // Imports must never destroy existing pages. Only the untouched initial blank
  // page is reused; otherwise imported pages are inserted immediately after
  // the currently selected page.
  function insertImportedPages(importedPages) {
    if (!Array.isArray(importedPages) || !importedPages.length) return;
    const initialBlank = __OPENX_SCOPE.pagesData.length === 1 && !pageHasContent(__OPENX_SCOPE.pagesData[0]);
    if (initialBlank) {
      __OPENX_SCOPE.pagesData.splice(0, 1, ...importedPages);
      __OPENX_SCOPE.currentPageIndex = 0;
    } else {
      const insertAt = Math.min(__OPENX_SCOPE.currentPageIndex + 1, __OPENX_SCOPE.pagesData.length);
      __OPENX_SCOPE.pagesData.splice(insertAt, 0, ...importedPages);
      __OPENX_SCOPE.currentPageIndex = insertAt;
    }
    __OPENX_SCOPE.loadPage(__OPENX_SCOPE.currentPageIndex, { saveCurrent: false });
  }

  function xmlDecode(value) {
    const el = document.createElement('textarea');
    el.innerHTML = value || '';
    return el.value;
  }

  function makeVisiblePptSlideImage(slideNumber, text) {
    const safe = String(text || `Slide ${slideNumber}`)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
    const words = safe.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    for (const word of words) {
      if ((line + ' ' + word).trim().length > 58) {
        if (line) lines.push(line);
        line = word;
      } else {
        line = (line + ' ' + word).trim();
      }
    }
    if (line) lines.push(line);
    const shown = lines.slice(0, 18);
    const textNodes = shown.map((lineText, i) =>
      `<text x="70" y="${155 + i * 34}" font-family="Arial, sans-serif" font-size="22" fill="#172033">${lineText}</text>`
    ).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
      <rect width="1280" height="720" fill="#ffffff"/>
      <rect x="0" y="0" width="1280" height="92" fill="#5b35d5"/>
      <text x="70" y="59" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#ffffff">Slide ${slideNumber}</text>
      ${textNodes || '<text x="70" y="155" font-family="Arial, sans-serif" font-size="22" fill="#172033">(No readable text found on this slide)</text>'}
      <text x="70" y="680" font-family="Arial, sans-serif" font-size="15" fill="#64748b">Imported by OpenX Smartboard • PPTX text preview</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  async function importPdf(file) {
    if (!window.pdfjsLib) throw new Error('PDF import library could not be loaded.');
    showBusy(true, 'Importing PDF pages...');
    try {
      const pdf = await window.pdfjsLib.getDocument({data: new Uint8Array(await file.arrayBuffer())}).promise;
      const maxPages = Math.min(pdf.numPages, 50);
      const importedPages = [];
      for (let pageNo = 1; pageNo <= maxPages; pageNo++) {
        const page = await pdf.getPage(pageNo);
        const viewport = page.getViewport({scale: 1.5});
        const c = document.createElement('canvas');
        c.width = Math.ceil(viewport.width);
        c.height = Math.ceil(viewport.height);
        await page.render({canvasContext: c.getContext('2d'), viewport}).promise;
        const src = c.toDataURL('image/png');
        const img = await new Promise((resolve, reject) => {
          const i = new Image();
          i.onload = () => resolve(i);
          i.onerror = () => reject(new Error(`Unable to decode PDF page ${pageNo}.`));
          i.src = src;
        });
        const maxW = Math.max(220, Math.min(900, window.innerWidth * 0.72));
        const maxH = Math.max(180, Math.min(650, window.innerHeight * 0.72));
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(20, img.width * scale);
        const h = Math.max(20, img.height * scale);
        importedPages.push({
          shapes: [{tool: 'image', imgObj: null, imgSrc: src,
            x: Math.max(20, window.innerWidth / 2 - w / 2),
            y: Math.max(20, window.innerHeight / 2 - h / 2), w, h}],
          undoStack: [], redoStack: []
        });
      }
      insertImportedPages(importedPages);
      if (pdf.numPages > maxPages) alert(`Imported first ${maxPages} of ${pdf.numPages} pages.`);
    } finally { showBusy(false); }
  }

  async function importPptx(file) {
    if (!window.JSZip) throw new Error('PPTX import library could not be loaded.');
    showBusy(true, 'Importing PowerPoint slides...');
    try {
      const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
      const slideNames = Object.keys(zip.files)
        .filter(n => /^ppt\/slides\/slide\d+\.xml$/i.test(n))
        .sort((a, b) => a.localeCompare(b, undefined, {numeric: true}));
      const importedPages = [];
      for (let i = 0; i < slideNames.length; i++) {
        const name = slideNames[i];
        const xml = await zip.files[name].async('text');
        let text = '';
        try {
          const doc = new DOMParser().parseFromString(xml, 'application/xml');
          text = Array.from(doc.getElementsByTagNameNS('*', 't'))
            .map(n => n.textContent || '').join(' ').trim();
        } catch (_) {}
        if (!text) {
          text = Array.from(xml.matchAll(/<[^:>]*:?t(?:\s[^>]*)?>([\s\S]*?)<\/[^:>]*:?t>/gi))
            .map(m => xmlDecode(m[1]).trim()).filter(Boolean).join(' ').trim();
        }
        const slideNo = i + 1;
        const src = makeVisiblePptSlideImage(slideNo, text);
        importedPages.push({
          shapes: [{
            tool: 'image', imgObj: null, imgSrc: src,
            x: Math.max(20, window.innerWidth / 2 - 480),
            y: Math.max(20, window.innerHeight / 2 - 270),
            w: 960, h: 540
          }],
          undoStack: [], redoStack: []
        });
      }
      if (!importedPages.length) throw new Error('No slides found in this PPTX.');
      insertImportedPages(importedPages);
    } finally { showBusy(false); }
  }

  async function importVideo(file) {
    showBusy(true,'Importing video...');
    try {
      const url=URL.createObjectURL(file);
      const video=document.createElement('video');
      video.controls=true; video.playsInline=true; video.preload='metadata'; video.src=url;
      await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=()=>reject(new Error('Unable to read this video.'));});
      const w=Math.min(760,video.videoWidth||640), h=Math.min(520,Math.round(w*(video.videoHeight||360)/(video.videoWidth||640)));
      __OPENX_SCOPE.shapes.push({tool:'video',videoObj:video,videoSrc:url,x:Math.max(20,window.innerWidth/2-w/2),y:Math.max(20,window.innerHeight/2-h/2),w,h});
      __OPENX_SCOPE.saveState(); __OPENX_SCOPE.redrawBoard();
      if(typeof mountOpenXVideoOverlay==='function') mountOpenXVideoOverlay();
    } finally { showBusy(false); }
  }

  function mountOpenXVideoOverlay(){
    let wrap=document.getElementById('openx-video-overlay');
    if(!wrap){
      wrap=document.createElement('div');
      wrap.id='openx-video-overlay';
      wrap.style.cssText='position:absolute;left:0;top:0;z-index:9999;display:none;pointer-events:none;';
      const host=__OPENX_SCOPE.canvas?.parentElement || document.body;
      if(getComputedStyle(host).position==='static') host.style.position='relative';
      host.appendChild(wrap);
    }
    const active=__OPENX_SCOPE.shapes.find(s=>s.tool==='video');
    if(!active || !active.videoObj){ wrap.style.display='none'; return; }
    wrap.style.display='block';
    wrap.innerHTML='';

    const panel=document.createElement('div');
    panel.style.cssText='position:relative;display:flex;flex-direction:column;gap:6px;pointer-events:auto;background:#090914;border:2px solid #8b5cf6;border-radius:12px;padding:6px;box-sizing:border-box;';
    const v=active.videoObj;
    v.controls=true; v.playsInline=true; v.preload='metadata';
    v.style.cssText='display:block;width:100%;height:100%;object-fit:contain;background:#000;border-radius:7px;';
    panel.appendChild(v);

    const controls=document.createElement('div');
    controls.style.cssText='display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;';
    const makeBtn=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='padding:5px 9px;border:1px solid #777;border-radius:7px;background:#29263b;color:#fff;cursor:pointer;font-size:12px;';b.addEventListener('click',fn);return b;};
    controls.appendChild(makeBtn('↶ 5s',()=>{v.currentTime=Math.max(0,(v.currentTime||0)-5);}));
    controls.appendChild(makeBtn('▶ / ❚❚',()=>{if(v.paused)v.play().catch(()=>{});else v.pause();}));
    controls.appendChild(makeBtn('10s ↷',()=>{v.currentTime=Math.min(Number.isFinite(v.duration)?v.duration:(v.currentTime||0)+10,(v.currentTime||0)+10);}));
    controls.appendChild(makeBtn('⛶ Fullscreen',()=>{if(panel.requestFullscreen)panel.requestFullscreen();else if(v.requestFullscreen)v.requestFullscreen();}));
    controls.appendChild(makeBtn('🗑 Delete video',()=>{
      const index=__OPENX_SCOPE.shapes.indexOf(active);
      if(index>=0){
        try{ if(active.videoObj) active.videoObj.pause(); }catch{}
        try{ if(active.videoSrc && active.videoSrc.startsWith('blob:')) URL.revokeObjectURL(active.videoSrc); }catch{}
        __OPENX_SCOPE.shapes.splice(index,1);
        __OPENX_SCOPE.selectedShapes=[];
        __OPENX_SCOPE.saveState();
        __OPENX_SCOPE.redrawBoard();
        wrap.style.display='none';
      }
    }));
    panel.appendChild(controls);

    const resize=document.createElement('div');
    resize.title='Resize video';
    resize.style.cssText='position:absolute;right:-7px;bottom:-7px;width:18px;height:18px;border:2px solid #fff;border-radius:5px;background:#8b5cf6;cursor:nwse-resize;touch-action:none;';
    panel.appendChild(resize);
    const dragbar=document.createElement('div');
    dragbar.title='Drag to move video';
    dragbar.textContent='⋮⋮  Move video';
    dragbar.style.cssText='position:absolute;left:8px;top:8px;z-index:2;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.72);color:#fff;font:12px sans-serif;cursor:move;user-select:none;touch-action:none;';
    panel.appendChild(dragbar);
    wrap.appendChild(panel);

    let action=null;
    const begin=(kind,e)=>{
      e.preventDefault(); e.stopPropagation();
      action={kind,startX:e.clientX,startY:e.clientY,x:active.x,y:active.y,w:active.w,h:active.h};
      (kind==='move'?dragbar:resize).setPointerCapture?.(e.pointerId);
    };
    const move=e=>{
      if(!action)return;
      const dx=e.clientX-action.startX, dy=e.clientY-action.startY;
      if(action.kind==='move'){
        active.x=Math.max(0,action.x+dx); active.y=Math.max(0,action.y+dy);
      }else{
        const ratio=Math.max(.2,action.h/Math.max(1,action.w));
        active.w=Math.max(160,action.w+dx);
        active.h=Math.max(90,action.h+dy);
        if(e.shiftKey) active.h=Math.max(90,active.w*ratio);
      }
      __OPENX_SCOPE.redrawBoard();
    };
    const end=()=>{if(action){action=null;__OPENX_SCOPE.saveState();__OPENX_SCOPE.redrawBoard();}};
    dragbar.addEventListener('pointerdown',e=>begin('move',e));
    resize.addEventListener('pointerdown',e=>begin('resize',e));
    window.addEventListener('pointermove',move);
    window.addEventListener('pointerup',end,{once:false});

    window.updateOpenXVideoOverlay=function(){
      const current=__OPENX_SCOPE.shapes.find(s=>s.tool==='video');
      if(!current || !current.videoObj){wrap.style.display='none';return;}
      wrap.style.display='block';
      wrap.style.left=Math.round(current.x)+'px';
      wrap.style.top=Math.round(current.y)+'px';
      panel.style.width=Math.round(Math.max(160,current.w))+'px';
      panel.style.height=Math.round(Math.max(110,current.h+42))+'px';
      v.style.width='100%';
      v.style.height=Math.round(Math.max(70,current.h))+'px';
    };
    window.updateOpenXVideoOverlay();
  }

  function renderPageToDataUrl(pageIndex, mime = 'image/png', quality = 0.92) {
    const temp = document.createElement('canvas');
    temp.width = Math.max(1, Math.round(window.innerWidth * 1.25));
    temp.height = Math.max(1, Math.round(window.innerHeight * 1.25));
    const scale = temp.width / Math.max(1, window.innerWidth);
    __OPENX_SCOPE.renderShapesToCanvas(temp.getContext('2d'), __OPENX_SCOPE.pagesData[pageIndex].shapes, scale, temp.width, temp.height);
    return temp.toDataURL(mime, quality);
  }

  function exportImages() {
    __OPENX_SCOPE.openPagePicker(indices => {
      indices.forEach((idx, n) => {
        const a = document.createElement('a');
        a.download = `openx-page-${idx + 1}.png`;
        a.href = renderPageToDataUrl(idx, 'image/png');
        setTimeout(() => a.click(), n * 150);
      });
    });
  }

  function exportPpt() {
    if (!window.PptxGenJS) { alert('PowerPoint export library is unavailable.'); return; }
    __OPENX_SCOPE.openPagePicker(async indices => {
      showBusy(true, 'Creating PowerPoint...');
      try {
        const pptx = new window.PptxGenJS();
        pptx.layout = 'LAYOUT_WIDE';
        pptx.author = 'OpenX Smartboard';
        for (const idx of indices) {
          const slide = pptx.addSlide();
          slide.background = { color: 'FFFFFF' };
          slide.addImage({ data: renderPageToDataUrl(idx, 'image/png'), x: 0, y: 0, w: 13.333, h: 7.5 });
        }
        await pptx.writeFile({ fileName: `openx-smartboard-${Date.now()}.pptx` });
      } catch (err) {
        console.error('PPT export failed:', err);
        alert('PowerPoint export failed. Please try again.');
      } finally { showBusy(false); }
    });
  }

  function exportPdfViaExisting() {
    byId('btnExportPDF')?.click();
  }

  // One capture handler overrides old placeholder menu handlers without changing UI.
  document.addEventListener('click', async e => {
    const importBtn = e.target.closest('[data-openx-import]');
    if (importBtn) {
      e.preventDefault(); e.stopImmediatePropagation();
      closeMainMenu();
      const type = importBtn.dataset.openxImport;
      if (type === 'image') byId('imageInput')?.click();
      if (type === 'pdf') byId('pdfImportInput')?.click();
      if (type === 'ppt') byId('pptImportInput')?.click();
      if (type === 'video') byId('videoImportInput')?.click();
      if (type === 'notebook') byId('projectInput')?.click();
      return;
    }

    const exportBtn = e.target.closest('[data-openx-export]');
    if (exportBtn) {
      e.preventDefault(); e.stopImmediatePropagation();
      closeMainMenu();
      const type = exportBtn.dataset.openxExport;
      if (type === 'image') exportImages();
      else if (type === 'ppt') exportPpt();
      else exportPdfViaExisting();
      return;
    }
  }, true);

  byId('pdfImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { await importPdf(file); }
    catch (err) { console.error(err); alert(`PDF import failed: ${err.message}`); }
  });

  byId('pptImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    if (/\.ppt$/i.test(file.name)) { alert('Legacy .ppt files are not supported by browsers. Please save the file as .pptx and import it again.'); return; }
    try { await importPptx(file); }
    catch (err) { console.error(err); alert(`PPTX import failed: ${err.message}`); }
  });

  byId('videoImportInput')?.addEventListener('change', async e => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    try { await importVideo(file); }
    catch (err) { console.error(err); alert(`Video import failed: ${err.message}`); }
  });

  // Reliable theme persistence for every existing Theme / Background button.
  document.querySelectorAll('[data-layout]').forEach(btn => {
    btn.addEventListener('click', e => {
      const layout = btn.dataset.layout;
      if (!['plain','grid','lines'].includes(layout)) return;
      e.stopPropagation();
      __OPENX_SCOPE.currentBgPattern = layout;
      localStorage.setItem('smartboard_bgPattern', layout);
      __OPENX_SCOPE.redrawBoard();
    }, true);
  });
  document.querySelectorAll('[data-bg]').forEach(btn => {
    btn.addEventListener('click', e => {
      const bg = btn.dataset.bg;
      if (!bg) return;
      e.stopPropagation();
      __OPENX_SCOPE.currentBgColor = bg;
      localStorage.setItem('smartboard_bgColor', bg);
      __OPENX_SCOPE.updateTheme(bg); __OPENX_SCOPE.redrawBoard();
    }, true);
  });
})();




// =========================================================
// OPENX IMPORT / EXPORT / THEME — CLEAN REBUILD
// Old V3 UI logic removed. Buttons are cloned to remove old listeners.
// =========================================================
(() => {
  const $ = id => document.getElementById(id);
  function ready(){
    // Remove old UI if present, then create fresh UI.
    ['openxMenuFlyout','openxThemeModal','openxCleanFlyout','openxCleanThemeModal'].forEach(id => {
      const el=$(id); if(el) el.remove();
    });

    const fly=document.createElement('div');
    fly.id='openxCleanFlyout'; fly.className='openx-clean-flyout hidden';
    fly.innerHTML='<div class="openx-clean-head"><span id="openxCleanFlyTitle"></span><button type="button" id="openxCleanFlyClose">×</button></div><div id="openxCleanFlyOptions" class="openx-clean-options"></div>';
    document.body.appendChild(fly);

    const modal=document.createElement('div');
    modal.id='openxCleanThemeModal'; modal.className='openx-clean-modal hidden';
    modal.innerHTML=`<div class="openx-clean-theme-card" role="dialog" aria-modal="true">
      <div class="openx-clean-theme-head"><b>🎨 Theme</b><button type="button" id="openxCleanThemeClose">×</button></div>
      <div class="openx-clean-theme-body">
        <div class="openx-clean-label">Layout</div>
        <div class="openx-clean-grid" id="openxCleanLayouts">
          <button type="button" data-layout="plain">Plain</button><button type="button" data-layout="grid">Grid</button><button type="button" data-layout="lines">Lines</button>
        </div>
        <div class="openx-clean-label">Background</div>
        <div class="openx-clean-grid" id="openxCleanColors">
          <button type="button" data-bg="#ffffff" style="background:#fff;color:#111">White</button><button type="button" data-bg="#f8fafc" style="background:#f8fafc;color:#111">Light</button><button type="button" data-bg="#121212">Dark</button><button type="button" data-bg="#0f172a">Navy</button>
        </div>
        <div class="openx-clean-custom"><span>Custom color</span><input id="openxCleanCustomColor" type="color" value="#ffffff"></div>
      </div>
      <div class="openx-clean-theme-foot"><button type="button" id="openxCleanThemeCancel">Cancel</button><button type="button" id="openxCleanThemeApply">Apply</button></div>
    </div>`;
    document.body.appendChild(modal);

    const title=$('openxCleanFlyTitle'), opts=$('openxCleanFlyOptions');
    let mode=null, pendingLayout=null, pendingBg=null;
    const importItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt'],['🎬 Video','video'],['📓 Notebook','notebook']];
    const exportItems=[['🖼 Image','image'],['📄 PDF','pdf'],['📊 PPT','ppt'],['📝 Editable PDF','editable-pdf']];

    function closeFly(){fly.classList.add('hidden');mode=null;}
    function openFly(kind,anchor){
      mode=kind; title.textContent=kind==='import'?'📥 Import':'📤 Export';
      const list=kind==='import'?importItems:exportItems;
      opts.innerHTML='';
      list.forEach(([label,type])=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.type=type;opts.appendChild(b);});
      const r=anchor.getBoundingClientRect();
      fly.style.left=Math.min(window.innerWidth-260,Math.max(8,r.right+8))+'px';
      fly.style.top=Math.min(window.innerHeight-300,Math.max(8,r.top))+'px';
      fly.classList.remove('hidden');
    }
    function closeTheme(){modal.classList.add('hidden');}
    function openTheme(){
      pendingLayout=localStorage.getItem('smartboard_bgPattern')||'plain';
      pendingBg=localStorage.getItem('smartboard_bgColor')||'#ffffff';
      $('openxCleanCustomColor').value=/^#[0-9a-f]{6}$/i.test(pendingBg)?pendingBg:'#ffffff';
      refreshTheme(); modal.classList.remove('hidden');
    }
    function refreshTheme(){
      document.querySelectorAll('#openxCleanLayouts button').forEach(b=>b.classList.toggle('selected',b.dataset.layout===pendingLayout));
      document.querySelectorAll('#openxCleanColors button').forEach(b=>b.classList.toggle('selected',b.dataset.bg.toLowerCase()===String(pendingBg).toLowerCase()));
    }

    // Clone only the three main buttons: this deletes all old click listeners.
    ['openxImportMenuBtn','openxExportMenuBtn','openxThemeMenuBtn'].forEach(id=>{
      const old=$(id); if(!old) return;
      const clean=old.cloneNode(true); old.replaceWith(clean);
      clean.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();
        if(id==='openxImportMenuBtn') openFly('import',clean);
        else if(id==='openxExportMenuBtn') openFly('export',clean);
        else openTheme();
      });
    });

    opts.addEventListener('click', e => {
      const b = e.target.closest('button[data-type]'); 
      if(!b) return;
      const type = b.dataset.type;
      const selectedMode = mode;
      closeFly();

      if (selectedMode === 'import') {
        // IMPORT FIX: Directly click the hidden file inputs correctly
        const map = {
          image: 'imageInput', 
          pdf: 'pdfImportInput', 
          ppt: 'pptImportInput', 
          video: 'videoImportInput', 
          notebook: 'projectInput'
        };
        const inputId = map[type];
        if (inputId && document.getElementById(inputId)) {
            document.getElementById(inputId).click();
        }
      } else {
        // EXPORT FIX: Directly trigger the functions that already exist in your app.js
        if (type === 'pdf' || type === 'editable-pdf') {
            document.getElementById('btnExportPDF')?.click();
        } else if (type === 'image') {
            if (typeof exportImages === 'function') {
                exportImages();
            } else {
                alert("Export image function is loading, please try again.");
            }
        } else if (type === 'ppt') {
            if (typeof exportPpt === 'function') {
                exportPpt();
            } else {
                alert("PPT Export library is loading.");
            }
        }
      }
    });
    
    $('openxCleanFlyClose').onclick=closeFly;
    $('openxCleanThemeClose').onclick=closeTheme;
    $('openxCleanThemeCancel').onclick=closeTheme;
    modal.addEventListener('click',e=>{if(e.target===modal)closeTheme();});
    $('openxCleanLayouts').addEventListener('click',e=>{const b=e.target.closest('button[data-layout]');if(b){pendingLayout=b.dataset.layout;refreshTheme();}});
    $('openxCleanColors').addEventListener('click',e=>{const b=e.target.closest('button[data-bg]');if(b){pendingBg=b.dataset.bg;refreshTheme();}});
    $('openxCleanCustomColor').addEventListener('input',e=>{pendingBg=e.target.value;refreshTheme();});
    $('openxCleanThemeApply').onclick=()=>{
      try{
        localStorage.setItem('smartboard_bgPattern',pendingLayout||'plain');
        localStorage.setItem('smartboard_bgColor',pendingBg||'#ffffff');
        if(typeof __OPENX_SCOPE.currentBgPattern!=='undefined') __OPENX_SCOPE.currentBgPattern=pendingLayout||'plain';
        if(typeof __OPENX_SCOPE.currentBgColor!=='undefined') __OPENX_SCOPE.currentBgColor=pendingBg||'#ffffff';
        if(typeof __OPENX_SCOPE.updateTheme==='function') __OPENX_SCOPE.updateTheme(pendingBg||'#ffffff');
        if(typeof __OPENX_SCOPE.redrawBoard==='function') __OPENX_SCOPE.redrawBoard();
      }catch(err){console.error('Theme apply error',err);}
      closeTheme();
    };
    document.addEventListener('click',e=>{if(!fly.contains(e.target)&&!e.target.closest('#openxImportMenuBtn,#openxExportMenuBtn'))closeFly();});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',ready,{once:true}); else ready();
})();




// ================= OPENX INSTANT — FINAL WORKING RADIAL HUB =================
(() => {
  function initInstant() {
    const host = document.getElementById('openxInstant');
    const core = document.getElementById('openxInstantCore');
    const ring = document.getElementById('openxInstantRing');
    if (!host || !core || !ring || host.dataset.ready === '1') return;
    host.dataset.ready = '1';

    const menus = {
      root: [
        ['✏️','Stylus Tools','stylus'],
        ['🔷','Shapes','shapes'],
        ['🗑️','Delete','delete'],
        ['📝','Sticky Notes','sticky'],
        ['🧠','Mind Map','mindmap'],
        ['➕','Add Page','page'],
        ['🎨','Settings','settings'],
        ['🌐','Browser','browser']
      ],
      stylus: [
        ['🖊️','Pen','pen'],
        ['🌈','Rainbow Pen','marker'],
        ['🟨','Highlighter','highlighter'],
        ['🇨🇳','Chinese Pen','chinese'],
        ['T','Text Pen','textpen'],
        ['✨','Magic Pen','glitter']
      ],
      shapes: [
        ['／','Line','line'],
        ['◯','Circle','circle'],
        ['▭','Rectangle','rect'],
        ['△','Triangle','triangle'],
        ['⬠','Pentagon','pentagon'],
        ['⬡','Hexagon','hexagon'],
        ['⬢','Heptagon','heptagon'],
        ['🛑','Octagon','octagon'],
        ['🛢️','Cylinder','cylinder'],
        ['🧊','Cube','cube'],
        ['▱','Cuboid','cuboid']
      ]
    };

    const allTools = new Set([
      'pen','marker','highlighter','chinese','textpen','glitter',
      'line','circle','rect','triangle','pentagon','hexagon','heptagon','octagon',
      'cylinder','cube','cuboid'
    ]);

    let level = 'root';
    let dragging = false;
    let moved = false;
    let sx = 0, sy = 0, bx = 0, by = 0;

    function clampPosition(x, y) {
      // Dynamic boundary check: Menu open hone par 155px space le, taaki icons canvas ke bahar na jayein.
      const isOpen = core.classList.contains('open');
      const r = isOpen ? 155 : 42; 
      const pad = 8;
      
      x = Math.max(r + pad, Math.min(window.innerWidth - r - pad, x));
      y = Math.max(r + pad, Math.min(window.innerHeight - r - pad, y));
      
      // setProperty ke sath 'important' lagane se CSS ki rukawat hat jayegi aur drag smooth hoga.
      host.style.setProperty('left', x + 'px', 'important');
      host.style.setProperty('top', y + 'px', 'important');
      host.style.setProperty('transform', 'none', 'important');
    }

    function currentCenter() {
      // The Instant host is a 0×0 anchor, so its left/top are the exact hub center.
      const rect = host.getBoundingClientRect();
      return { x: rect.left, y: rect.top };
    }

    function closeFloatingPanels() {
      document.getElementById('openxInstantSettings')?.classList.remove('show');
      document.getElementById('openxInstantBrowser')?.classList.remove('show');
    }

    function closeMenu() {
      ring.classList.add('hidden');
      ring.innerHTML = '';
      core.classList.remove('open');
      level = 'root';
    }

    // Select the REAL existing OpenX tool.
    // The original toolbar uses pointerdown listeners, not click listeners.
    function selectRealTool(tool) {
      const subButton = document.querySelector(`.horizontal-popover .tool[data-tool="${tool}"]`);
      if (subButton) {
        subButton.dispatchEvent(new PointerEvent('pointerdown', {
          bubbles: true,
          cancelable: true,
          pointerType: 'mouse',
          clientX: 0,
          clientY: 0
        }));
      }

      // Safety fallback: keep the same global drawing engine state in sync.
      if (typeof __OPENX_SCOPE.currentTool !== 'undefined') {
        __OPENX_SCOPE.currentTool = tool;
        __OPENX_SCOPE.currentColor = __OPENX_SCOPE.toolColors[tool] || __OPENX_SCOPE.currentColor || '#000000';
        __OPENX_SCOPE.currentSize = __OPENX_SCOPE.toolSizes[tool] || __OPENX_SCOPE.currentSize || 3;
        if (typeof __OPENX_SCOPE.mainColorPicker !== 'undefined' && __OPENX_SCOPE.mainColorPicker) {
          __OPENX_SCOPE.mainColorPicker.value = __OPENX_SCOPE.currentColor;
        }
        if (typeof __OPENX_SCOPE.updateSizePreview === 'function') __OPENX_SCOPE.updateSizePreview();
        if (typeof __OPENX_SCOPE.updateToolIcons === 'function') __OPENX_SCOPE.updateToolIcons();
      }

      // Update toolbar active state without inventing a second drawing system.
      const toolbarTool = document.querySelector(`.tool[data-tool="${tool}"]:not(.horizontal-popover .tool)`);
      if (toolbarTool) {
        document.querySelectorAll('.tool[data-tool]:not(.horizontal-popover .tool)')
          .forEach(btn => btn.classList.remove('active'));
        toolbarTool.classList.add('active');
      }
    }

    function createSettingsPanel() {
      let panel = document.getElementById('openxInstantSettings');
      if (panel) return panel;

      panel = document.createElement('div');
      panel.id = 'openxInstantSettings';
      panel.className = 'openx-instant-panel';
      panel.innerHTML = `
        <div class="openx-panel-head">
          <strong>🎨 Tool Settings</strong>
          <button type="button" class="openx-panel-close" aria-label="Close">×</button>
        </div>
        <div class="openx-panel-tool">Current Tool: <b id="openxInstantCurrentTool">Pen</b></div>
        <label class="openx-panel-row">
          <span>Nib / Stroke Size</span>
          <input id="openxInstantSize" type="range" min="1" max="60" value="3">
          <b id="openxInstantSizeValue">3px</b>
        </label>
        <label class="openx-panel-row">
          <span>Colour</span>
          <input id="openxInstantColor" type="color" value="#000000">
        </label>
        <div class="openx-panel-colors">
          ${['#000000','#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#a855f7','#ec4899','#ffffff']
            .map(c => `<button type="button" data-color="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
        </div>
      `;
      document.body.appendChild(panel);

      panel.querySelector('.openx-panel-close').addEventListener('click', () => panel.classList.remove('show'));

      const sizeInput = panel.querySelector('#openxInstantSize');
      const sizeValue = panel.querySelector('#openxInstantSizeValue');
      sizeInput.addEventListener('input', () => {
        if (!__OPENX_SCOPE.currentTool || __OPENX_SCOPE.currentTool === 'select') return;
        const max = __OPENX_SCOPE.toolMaxSizes[__OPENX_SCOPE.currentTool] || 60;
        let value = Math.max(1, Math.min(max, parseInt(sizeInput.value, 10) || 1));
        if (typeof __OPENX_SCOPE.setToolSize === 'function') __OPENX_SCOPE.setToolSize(__OPENX_SCOPE.currentTool, value);
        else __OPENX_SCOPE.toolSizes[__OPENX_SCOPE.currentTool] = value;
        __OPENX_SCOPE.currentSize = __OPENX_SCOPE.toolSizes[__OPENX_SCOPE.currentTool] || value;
        sizeValue.textContent = `${__OPENX_SCOPE.currentSize}px`;
        if (typeof __OPENX_SCOPE.updateSizePreview === 'function') __OPENX_SCOPE.updateSizePreview();
      });

      const colorInput = panel.querySelector('#openxInstantColor');
      colorInput.addEventListener('input', () => {
        if (!__OPENX_SCOPE.currentTool || __OPENX_SCOPE.currentTool === 'select' || __OPENX_SCOPE.currentTool === 'eraser') return;
        __OPENX_SCOPE.currentColor = colorInput.value;
        __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] = __OPENX_SCOPE.currentColor;
        if (typeof __OPENX_SCOPE.mainColorPicker !== 'undefined' && __OPENX_SCOPE.mainColorPicker) __OPENX_SCOPE.mainColorPicker.value = __OPENX_SCOPE.currentColor;
        if (typeof __OPENX_SCOPE.updateToolIcons === 'function') __OPENX_SCOPE.updateToolIcons();
        if (typeof __OPENX_SCOPE.updateSizePreview === 'function') __OPENX_SCOPE.updateSizePreview();
      });

      panel.querySelectorAll('[data-color]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!__OPENX_SCOPE.currentTool || __OPENX_SCOPE.currentTool === 'select' || __OPENX_SCOPE.currentTool === 'eraser') return;
          const color = btn.dataset.color;
          colorInput.value = color;
          __OPENX_SCOPE.currentColor = color;
          __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] = color;
          if (typeof __OPENX_SCOPE.mainColorPicker !== 'undefined' && __OPENX_SCOPE.mainColorPicker) __OPENX_SCOPE.mainColorPicker.value = color;
          if (typeof __OPENX_SCOPE.updateToolIcons === 'function') __OPENX_SCOPE.updateToolIcons();
          if (typeof __OPENX_SCOPE.updateSizePreview === 'function') __OPENX_SCOPE.updateSizePreview();
        });
      });

      return panel;
    }

    function openSettings() {
      const panel = createSettingsPanel();
      const center = currentCenter();
      const currentName = (__OPENX_SCOPE.currentTool || 'pen')
        .replace('marker','Rainbow Pen')
        .replace('textpen','Text Pen')
        .replace('glitter','Magic Pen');
      panel.querySelector('#openxInstantCurrentTool').textContent =
        currentName.charAt(0).toUpperCase() + currentName.slice(1);

      const max = __OPENX_SCOPE.toolMaxSizes[__OPENX_SCOPE.currentTool] || 60;
      const value = __OPENX_SCOPE.toolSizes[__OPENX_SCOPE.currentTool] || __OPENX_SCOPE.currentSize || 3;
      const sizeInput = panel.querySelector('#openxInstantSize');
      sizeInput.max = max;
      sizeInput.value = Math.min(max, value);
      panel.querySelector('#openxInstantSizeValue').textContent = `${value}px`;

      const colorInput = panel.querySelector('#openxInstantColor');
      colorInput.value = __OPENX_SCOPE.toolColors[__OPENX_SCOPE.currentTool] || __OPENX_SCOPE.currentColor || '#000000';
      colorInput.disabled = (__OPENX_SCOPE.currentTool === 'eraser' || __OPENX_SCOPE.currentTool === 'select');

      panel.style.left = `${Math.min(window.innerWidth - 360, Math.max(10, center.x + 70))}px`;
      panel.style.top = `${Math.min(window.innerHeight - 270, Math.max(10, center.y - 110))}px`;
      panel.classList.add('show');
    }

    function createBrowserPanel() {
      let panel = document.getElementById('openxInstantBrowser');
      if (panel) return panel;

      panel = document.createElement('div');
      panel.id = 'openxInstantBrowser';
      panel.className = 'openx-browser-panel';
      panel.innerHTML = `
        <div class="openx-browser-head">
          <strong>🌐 OpenX Browser</strong>
          <button type="button" class="openx-browser-close" aria-label="Close browser">×</button>
        </div>
        <form class="openx-browser-search">
          <input type="text" placeholder="Search the web..." autocomplete="off">
          <button type="submit">Search</button>
        </form>
        <div class="openx-browser-status">Search stays inside OpenX.</div>
        <div class="openx-browser-results">
          <div class="openx-browser-home">
            <div class="openx-browser-home-icon">🌐</div>
            <h2>OpenX Browser</h2>
            <p>Search for information and read the answer directly inside your OpenX Smartboard.</p>
          </div>
        </div>
      `;
      document.body.appendChild(panel);

      panel.querySelector('.openx-browser-close').addEventListener('click', () => panel.classList.remove('show'));
      const input = panel.querySelector('input');
      const status = panel.querySelector('.openx-browser-status');
      const results = panel.querySelector('.openx-browser-results');

      const esc = (value='') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const linkify = (url) => url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a>` : '';

      async function searchInsideOpenX(query) {
        const q = query.trim();
        if (!q) return;
        status.textContent = `Searching inside OpenX: ${q}`;
        results.innerHTML = `<div class="openx-browser-loading"><div class="openx-browser-spinner"></div><b>Searching…</b><span>Getting answers without leaving your Smartboard.</span></div>`;

        let ddg = null, wiki = null;
        try {
          const [ddgRes, wikiRes] = await Promise.allSettled([
            fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`),
            fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*&srlimit=6`)
          ]);
          if (ddgRes.status === 'fulfilled' && ddgRes.value.ok) ddg = await ddgRes.value.json();
          if (wikiRes.status === 'fulfilled' && wikiRes.value.ok) wiki = await wikiRes.value.json();
        } catch (err) {
          console.warn('OpenX in-app search error:', err);
        }

        const answer = ddg?.AbstractText || ddg?.Answer || '';
        const answerSource = ddg?.AbstractURL || ddg?.AbstractSource || '';
        const related = [];
        const collectRelated = (items) => (items || []).forEach(item => {
          if (item?.Topics) collectRelated(item.Topics);
          else if (item?.Text) related.push(item);
        });
        collectRelated(ddg?.RelatedTopics);
        const wikiItems = wiki?.query?.search || [];

        let html = '';
        if (answer) {
          html += `<section class="openx-browser-answer"><div class="openx-browser-badge">INSTANT ANSWER</div><h2>${esc(ddg?.Heading || q)}</h2><p>${esc(answer)}</p>${answerSource ? `<div class="openx-browser-source">${linkify(answerSource)}</div>` : ''}</section>`;
        }

        if (related.length) {
          html += `<section class="openx-browser-section"><h3>Related results</h3>`;
          related.slice(0, 6).forEach(item => {
            html += `<article class="openx-browser-result-card"><p>${esc(item.Text)}</p>${item.FirstURL ? linkify(item.FirstURL) : ''}</article>`;
          });
          html += `</section>`;
        }

        if (wikiItems.length) {
          html += `<section class="openx-browser-section"><h3>Knowledge results</h3>`;
          wikiItems.forEach(item => {
            const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/ /g, '_'))}`;
            html += `<article class="openx-browser-result-card"><h4>${esc(item.title)}</h4><p>${item.snippet || 'Open this result for more information.'}</p>${linkify(url)}</article>`;
          });
          html += `</section>`;
        }

        if (!html) {
          html = `<div class="openx-browser-empty"><div>🔎</div><h2>No in-app answer found</h2><p>Try a more specific search. The OpenX Browser keeps search answers inside the Smartboard whenever a public answer source is available.</p></div>`;
        }
        results.innerHTML = html;
        status.textContent = `Results for: ${q}`;
      }

      panel.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        searchInsideOpenX(input.value);
      });
      return panel;
    }

    function openBrowser() {
      const panel = createBrowserPanel();
      panel.classList.add('show');
      const input = panel.querySelector('input');
      setTimeout(() => input.focus(), 0);
    }

    function performAction(key) {
      if (allTools.has(key)) {
        selectRealTool(key);
        return;
      }

      if (key === 'delete') {
        // Instant Delete always clears the ENTIRE current page in one tap.
        if (__OPENX_SCOPE.shapes.length > 0) {
          __OPENX_SCOPE.shapes = [];
          __OPENX_SCOPE.selectedShapes = [];
          __OPENX_SCOPE.lassoBox = null;
          __OPENX_SCOPE.isDragging = false;
          __OPENX_SCOPE.isResizing = false;
          __OPENX_SCOPE.resizeShape = null;
          __OPENX_SCOPE.selectionResizeState = null;
          __OPENX_SCOPE.selectionMenu.style.display = 'none';
          __OPENX_SCOPE.saveState();
          __OPENX_SCOPE.redrawBoard();
        }
        __OPENX_SCOPE.currentTool = 'select';
        return;
      }

      if (key === 'sticky') {
        document.getElementById('moreSticky')?.click();
        return;
      }

      if (key === 'page') {
        document.getElementById('btnAddPage')?.click();
        return;
      }

      if (key === 'mindmap') {
        // The Mind Map button is converted to data-openx-mindmap during initialization.
        document.querySelector('[data-openx-mindmap]')?.click();
        return;
      }

      if (key === 'settings') {
        openSettings();
        return;
      }

      if (key === 'browser') {
        openBrowser();
      }
    }

    function renderMenu() {
      // Completely remove the previous level before showing the new submenu.
      ring.classList.add('hidden');
      ring.replaceChildren();
      const items = menus[level] || menus.root;
      const radius = level === 'root' ? 122 : 112;

      items.forEach((item, i) => {
        const angle = -Math.PI / 2 + (Math.PI * 2 * i / items.length);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'openx-instant-item';
        b.style.setProperty('--pos', `translate(${x}px,${y}px)`);
        b.innerHTML = `<i>${item[0]}</i><span>${item[1]}</span>`;

        b.addEventListener('pointerdown', e => e.stopPropagation());
        b.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();

          if (item[2] === 'stylus' || item[2] === 'shapes') {
            level = item[2];
            renderMenu();
            return;
          }

          performAction(item[2]);
          if (item[2] !== 'settings' && item[2] !== 'browser') closeMenu();
        });

        ring.appendChild(b);
      });

      if (level !== 'root') {
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'openx-instant-item openx-instant-back';
        back.style.setProperty('--pos', 'translate(0px,0px)');
        back.innerHTML = '<i>↩</i><span>Back</span>';
        back.addEventListener('click', e => {
          e.preventDefault();
          e.stopPropagation();
          level = 'root';
          renderMenu();
        });
        ring.appendChild(back);
      }

      ring.classList.remove('hidden');
      core.classList.add('open');
    }

    core.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      if (moved) {
        moved = false;
        return;
      }
      closeFloatingPanels();
      if (ring.classList.contains('hidden')) {
        level = 'root';
        renderMenu(); // Ye class 'open' add karta hai
        
        // Menu open hote hi usko safe canvas bounds mein slide karne ke liye:
        const c = currentCenter();
        clampPosition(c.x, c.y); 
      } else {
        closeMenu(); // Ye class 'open' hata deta hai
        
        // Menu close hone par normal boundaries waapas set karne ke liye:
        const c = currentCenter();
        clampPosition(c.x, c.y);
      }
    });

    let activePointerId = null;
    core.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      moved = false;
      activePointerId = e.pointerId;
      sx = e.clientX;
      sy = e.clientY;
      const c = currentCenter();
      bx = c.x;
      by = c.y;
      core.setPointerCapture?.(e.pointerId);
      // Keep the menu state for the click toggle: first click opens, second click closes.
    });

    function moveInstantHub(e) {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.hypot(dx, dy) > 4) moved = true;
      if (moved) clampPosition(bx + dx, by + dy);
    }
    core.addEventListener('pointermove', moveInstantHub);
    window.addEventListener('pointermove', moveInstantHub, { passive: false });

    function endDrag(e) {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      dragging = false;
      activePointerId = null;
      try { core.releasePointerCapture?.(e.pointerId); } catch (_) {}
      // Keep the moved flag through the synthetic click so dragging never opens the menu.
      if (moved) setTimeout(() => { moved = false; }, 0);
    }
    core.addEventListener('pointerup', endDrag);
    core.addEventListener('pointercancel', endDrag);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    document.addEventListener('pointerdown', e => {
      if (!host.contains(e.target) &&
          !document.getElementById('openxInstantSettings')?.contains(e.target) &&
          !document.getElementById('openxInstantBrowser')?.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      const c = currentCenter();
      clampPosition(c.x, c.y);
    });
    // Start on the left side; the old center startup position is removed.
    clampPosition(66, window.innerHeight * 0.5);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInstant, { once: true });
  } else {
    initInstant();
  }
})();

// ===== GLOBAL ACTION BUTTON HIGHLIGHTER =====
document.addEventListener("DOMContentLoaded", () => {
    // Aapke saare tools aur action buttons ki list
    const allBoardButtons = [
        'btnOpenProfile', 'btnMainMenu', 'btnAppExit', 
        'btnSelect', 'btnStylusGroup', 'btnShapesGroup', 'btnEraserMenu', 
        'btnGeometryTools', 'btnOpenSimulations', 
        'btnUndo', 'btnRedo', 'btnMainExport', 'btnMore', 
        'btnPrevPage', 'btnNextPage', 'btnAddPage'
    ];

    allBoardButtons.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            // Click (pointerdown) hone par ye logic chalega
            btn.addEventListener('pointerdown', () => {
                
                // 1. Pehle list mein maujood saare buttons se 'active' background hatao
                allBoardButtons.forEach(btnId => {
                    const b = document.getElementById(btnId);
                    if (b) b.classList.remove('active');
                });
                
                // 2. Ab sirf usi button par 'active' lagao jispar aapne click kiya hai
                btn.classList.add('active');
            });
        }
    });
});