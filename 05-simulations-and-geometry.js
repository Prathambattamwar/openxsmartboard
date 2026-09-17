// OpenX Smartboard — Simulations & Geometry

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
  if (typeof closePopovers === 'function') closePopovers();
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
    compass.color = (typeof currentColor !== 'undefined' ? currentColor : '#22c55e');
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
        
        const useColor = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        const useSize = typeof currentSize !== 'undefined' ? currentSize : 3;

        // Draw perfect LIVE Preview on Draft Canvas using math, not mouse paths
        if(typeof draftCtx !== 'undefined' && draftCtx) {
            draftCtx.save();
            draftCtx.globalCompositeOperation = 'source-over';
            draftCtx.strokeStyle = useColor;
            draftCtx.lineWidth = useSize;
            draftCtx.lineCap = 'round';
            draftCtx.beginPath();
            
            let ccw = compass.drawAccumulated < 0;
            draftCtx.arc(compass.x, compass.y, compass.radius, compass.drawStartA, compass.drawStartA + compass.drawAccumulated, ccw);
            draftCtx.stroke();
            draftCtx.restore();
        }
        
        compass.lastA = ca;
        compass.angle = ca;
    }
    renderCompass();
});

window.addEventListener('pointerup', function() {
    if (compass.action === 'draw' && Math.abs(compass.drawAccumulated) > 0.05) {
        const useColor = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        const useSize = typeof currentSize !== 'undefined' ? currentSize : 3;
        
        // FIX: If they drew a full 360 circle, save it natively as a Circle object!
        if (Math.abs(compass.drawAccumulated) >= Math.PI * 1.95) {
            shapes.push({ tool: 'circle', x: compass.x, y: compass.y, radius: compass.radius, color: useColor, size: useSize });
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
            shapes.push({ tool: 'pen', points: perfectPoints, color: useColor, size: useSize });
        }

        if(typeof draftCtx !== 'undefined' && draftCtx) draftCtx.clearRect(0, 0, canvas.width, canvas.height);
        if(typeof saveState === 'function') saveState();
        if(typeof redrawBoard === 'function') redrawBoard();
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
    
    let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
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
    const cRect = canvas.getBoundingClientRect();
    const bx = protPosX - cRect.left;
    const by = protPosY - cRect.top;
    const containerWidth = parseFloat(protContainer.style.width) || protWidth;
    const lineLen = (385 / 800) * containerWidth;
    const totalRad = (armAngle - protRot) * Math.PI / 180;
    const ax = bx + lineLen * Math.cos(-totalRad);
    const ay = by + lineLen * Math.sin(-totalRad);

    let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
    let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
    shapes.push({ tool: 'line', x1: bx, y1: by, x2: ax, y2: ay, color: colorToUse, size: sizeToUse });
    if(typeof saveState === 'function') saveState();
    if(typeof redrawBoard === 'function') redrawBoard();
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
    const dr = canvas.getBoundingClientRect();
    rLSX = sn.x - dr.left; rLSY = sn.y - dr.top; rLCX = rLSX; rLCY = rLSY;
    rLA = true;
    rulerTracePoints = [{ x: rLSX, y: rLSY }];
    e.preventDefault();
}

function rPM(e) {
    if (!rLA) return;
    const p = e.touches ? e.touches[0] : e;
    const sn = snapRuler(p.clientX, p.clientY);
    const dr = canvas.getBoundingClientRect();
    rLCX = sn.x - dr.left; rLCY = sn.y - dr.top;
    rulerTracePoints.push({ x: rLCX, y: rLCY });

    if(typeof draftCtx !== 'undefined' && draftCtx) {
        draftCtx.clearRect(0, 0, canvas.width, canvas.height);
        draftCtx.save();
        draftCtx.globalCompositeOperation = 'source-over';
        let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
        draftCtx.strokeStyle = colorToUse;
        draftCtx.lineWidth = sizeToUse;
        draftCtx.lineCap = 'round';
        draftCtx.beginPath();
        draftCtx.moveTo(rLSX, rLSY);
        draftCtx.lineTo(rLCX, rLCY);
        draftCtx.stroke();
        draftCtx.restore();
    }
    e.preventDefault();
}

function rPU() {
    if (!rLA) return;
    rLA = false;
    if (rulerTracePoints.length > 1) {
        let colorToUse = typeof currentColor !== 'undefined' ? currentColor : '#000000';
        let sizeToUse = typeof currentSize !== 'undefined' ? currentSize : 3;
        shapes.push({ tool: 'line', x1: rLSX, y1: rLSY, x2: rLCX, y2: rLCY, color: colorToUse, size: sizeToUse });
        if(typeof draftCtx !== 'undefined' && draftCtx) draftCtx.clearRect(0, 0, canvas.width, canvas.height);
        if(typeof saveState === 'function') saveState();
        if(typeof redrawBoard === 'function') redrawBoard();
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
