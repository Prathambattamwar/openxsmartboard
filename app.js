// OpenX Smartboard — split runtime loader
//
// IMPORTANT:
// app-runtime.js is intentionally imported STATICALY here.
// This preserves the original module execution timing, including all
// DOMContentLoaded listeners in the original app.js.
// The numbered files are the logical source split used for maintenance;
// app-runtime.js is the exact executable runtime assembled from the
// original app.js so cross-block scope and startup order cannot break.
import './app-runtime.js';
