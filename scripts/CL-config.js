/* jshint esversion: 6 */
/*
 * CL-config.js is the first part of the CL.js bundle. It holds the
 * configuration the other parts read. On feeds.library.caltech.edu it is
 * generated from codemeta.json (see CL-config.js.tmpl in the feeds_v1.6
 * project) and Version is the feeds release, not the CL-js release. This copy
 * is the default used when building scripts/CL.js in this repository.
 */
(function (document, window) {
    "use strict";
    /* CL is our containing our configuration for the feeds services */
    window.CL = {
    	"Version": "1.0.1",
	"FeedsBaseURL": "https://feeds.library.caltech.edu"
    };
}(document, window));
