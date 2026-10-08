    // ============================================================================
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
            { name: "Balbharati Books ↗", url: "https://books.ebalbharati.in/ebook.aspx", external: true }
          ]
        }
      },
      // Cloudinary Root Folders (e.g., NCERT BOOKS) will automatically build inside this object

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

    // Render static tree data for PhET, Videos, and eBooks (Upgraded for Deep Folders)
    function renderTree() {
      const container = document.getElementById("simTree");
      if (!container) return;
      container.innerHTML = "";

      let activeData;
      if (currentMode === 'phet') activeData = phetData;
      else if (currentMode === 'videos') activeData = videoData;
      else if (currentMode === 'ebooks') activeData = eBooksData;
      else return;

      for (const [key, category] of Object.entries(activeData)) {
        const catHeader = document.createElement("div");
        catHeader.className = "subject-header";
        catHeader.innerHTML = `<span style="display:flex; align-items:center;">${category.title || key}</span> <span style="font-size:1.1rem; margin-left:auto;">▼</span>`;

        const catContent = document.createElement("div");
        catContent.classList.add("hidden");
        catContent.style.paddingLeft = "8px"; 

        if (category.chapters) {
          for (const [chapName, sims] of Object.entries(category.chapters)) {
            const chapHeader = document.createElement("div");
            chapHeader.className = "subject-header";
            chapHeader.style.backgroundColor = "transparent";
            chapHeader.style.borderLeft = "2px solid var(--border)";
            chapHeader.style.marginTop = "4px";
            chapHeader.innerHTML = `<span style="font-size:0.85rem; color:var(--primary); font-weight:700; text-transform:uppercase;">${chapName}</span> <span style="font-size:1.1rem; margin-left:auto;">▼</span>`;

            const chapContent = document.createElement("div");
            chapContent.classList.add("hidden");

            if (sims.length === 0) {
              chapContent.innerHTML = `<div class="sim-item" style="opacity:0.6; cursor:default;">Coming Soon...</div>`;
            } else {
              sims.forEach(sim => {
                const simEl = document.createElement("div");
                simEl.className = "sim-item";
                simEl.innerText = sim.name;
                simEl.onclick = () => loadSimulation(sim.name, sim.url, sim.external);
                chapContent.appendChild(simEl);
              });
            }

            chapHeader.onclick = (e) => {
              e.stopPropagation();
              chapContent.classList.toggle("hidden");
              chapHeader.querySelector('span:last-child').innerText = chapContent.classList.contains("hidden") ? "▼" : "▲";
            };
            catContent.appendChild(chapHeader);
            catContent.appendChild(chapContent);
          }
        }

        if (category.folders) {
          buildRecursiveFolders(category.folders, catContent);
        }

        catHeader.onclick = () => {
          catContent.classList.toggle("hidden");
          catHeader.querySelector('span:last-child').innerText = catContent.classList.contains("hidden") ? "▼" : "▲";
        };

        container.appendChild(catHeader);
        container.appendChild(catContent);
      }
    }

    function buildRecursiveFolders(folderObj, parentContainer) {
      const sortedKeys = Object.keys(folderObj).sort();

      sortedKeys.forEach(folderName => {
        const contents = folderObj[folderName];

        if (folderName === "_files") {
          contents.forEach(file => {
            const fileEl = document.createElement("div");
            fileEl.className = "sim-item";
            fileEl.innerHTML = `<span style="font-size: 1.1rem; margin-right: 8px;">📄</span> ${file.name}`;
            
            // FIX: Safely call the function regardless of its global window scope
            fileEl.onclick = () => {
                if (typeof loadSimulation === 'function') {
                    loadSimulation(file.name, file.url, file.external);
                } else if (typeof window.loadSimulation === 'function') {
                    window.loadSimulation(file.name, file.url, file.external);
                } else {
                    console.error("loadSimulation function is not accessible from this scope.");
                }
            };
            
            parentContainer.appendChild(fileEl);
          });
        } else {
          const folderHeader = document.createElement("div");
          folderHeader.className = "subject-header";
          folderHeader.style.backgroundColor = "transparent";
          folderHeader.style.borderLeft = "2px solid var(--border)";
          folderHeader.style.marginTop = "4px";
          folderHeader.innerHTML = `<span style="font-size:0.85rem; color:var(--text-main); font-weight:600; display:flex; align-items:center;"><span style="font-size:1.1rem; margin-right:8px;">📁</span>${folderName}</span> <span style="font-size:1.1rem; margin-left:auto;">▼</span>`;

          const folderContent = document.createElement("div");
          folderContent.classList.add("hidden");
          folderContent.style.paddingLeft = "12px";

          buildRecursiveFolders(contents, folderContent);

          folderHeader.onclick = (e) => {
            e.stopPropagation();
            folderContent.classList.toggle("hidden");
            folderHeader.querySelector('span:last-child').innerText = folderContent.classList.contains("hidden") ? "▼" : "▲";
          };

          parentContainer.appendChild(folderHeader);
          parentContainer.appendChild(folderContent);
        }
      });
    }

    // -----------------------------------------
    // Cloudinary Automated E-Books Fetch
    // -----------------------------------------
    async function fetchBooksFromCloudinary() {
      const cloudName = 'jkhyxfzz';
      const tagName = 'books'; 
      const listUrl = `https://res.cloudinary.com/${cloudName}/image/list/${tagName}.json`;

      try {
        const response = await fetch(listUrl + "?v=" + new Date().getTime());
        if (!response.ok) return;

        const data = await response.json();
        const cloudinaryTree = {};

        data.resources.forEach(file => {
            const parts = file.public_id.split('/');
            const fileName = parts.pop(); 
            const rootFolderName = parts.length > 0 ? parts.shift() : "Uncategorized Books";
            const rootKey = "cloud_" + rootFolderName.replace(/\s+/g, '_').toLowerCase();

            if (!eBooksData[rootKey]) {
                eBooksData[rootKey] = { title: rootFolderName, folders: {} };
            }

            let currentLevel = eBooksData[rootKey].folders;
            parts.forEach(folderName => {
                if (!currentLevel[folderName]) currentLevel[folderName] = {};
                currentLevel = currentLevel[folderName];
            });

            if (!currentLevel._files) currentLevel._files = [];

            const encodedPublicId = file.public_id.split('/').map(encodeURIComponent).join('/');
            let format = file.format || 'pdf';
            
            // This direct URL will be caught and made full-screen by loadSimulation
            let directPdfUrl = `https://res.cloudinary.com/${cloudName}/image/upload/v${file.version}/${encodedPublicId}.${format}`;

            currentLevel._files.push({ name: fileName, url: directPdfUrl, external: false });
        });

        eBooksData.cloudinary.folders = cloudinaryTree;
        if (currentMode === 'ebooks') renderTree();

      } catch (error) {
        console.error('Error fetching Cloudinary Books:', error);
      }
    }
    window.addEventListener('load', fetchBooksFromCloudinary);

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
    window.loadSimulation = function loadSimulation(name, url, external = false) {
      if (external) {
        window.open(url, '_blank');
        return;
      }

      // Hide Sketchfab controls
      const sketchControls = document.getElementById("sketchfabControls");
      if (sketchControls) sketchControls.style.display = "none";
      
      const fsBtn = document.getElementById("fullscreenBtn");
      if (fsBtn) fsBtn.classList.remove("hidden");
      
      if (typeof viewerAPI !== 'undefined') viewerAPI = null;

      const placeholder = document.getElementById("whiteboardPlaceholder");
      const iframeOriginal = document.getElementById("phetIframe");
      const titleSpan = document.getElementById("active-sim-title");

      // Clean up any stray viewers from our previous attempts
      const existingViewer = document.getElementById("activeViewer");
      if (existingViewer) existingViewer.remove();

      if (placeholder) placeholder.classList.add("hidden");
      
      // FIX: Route the content directly into your existing right-side iframe layout
      if (iframeOriginal) {
        iframeOriginal.classList.remove("hidden");
        
        if (url.toLowerCase().includes('.pdf')) {
          // Use proxy for PDFs to bypass browser blocks
          iframeOriginal.src = `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
          iframeOriginal.style.backgroundColor = "#ffffff";
        } else {
          iframeOriginal.src = url;
          iframeOriginal.style.backgroundColor = "#000000";
        }
      }
      
      let icon = "science";
      if (typeof currentMode !== 'undefined') {
          if(currentMode === "videos") icon = "smart_display";
          if(currentMode === "ebooks") icon = "menu_book";
      }
      
      if (titleSpan) {
        titleSpan.innerHTML = `<span class="material-symbols-outlined" style="font-size: 1.2rem; vertical-align: text-bottom; color: var(--primary); margin-right: 8px;">${icon}</span><span id="title-text">${name}</span>`;
      }
    };

    // Guarantee global scope access
    if (typeof globalThis !== 'undefined') globalThis.loadSimulation = window.loadSimulation;


    // ============================================================================
