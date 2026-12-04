/**
 * CL-doi-media.js adds an embedded video player generated from
 * DOI media metadata.
 *
 * @author R. S. Doiel
 *
Copyright (c) 2019, Caltech
All rights not granted herein are expressly reserved by Caltech.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */
/*jshint esversion: 6 */
/*
 * CL-doi-media.js can be used on its own or as part of the CL.js bundle.
 *
 * Declarative use (recommended, works with <script defer> and needs no
 * inline JavaScript):
 *
 *   <div data-doi-video="10.22002/D1.1099"></div>
 *
 * Optional attributes: data-doi-video-item (index into the DOI's media list,
 * default is the first video), data-doi-video-width (default 640) and
 * data-doi-video-height (default 480). Elements are rendered when the page
 * has finished parsing, or immediately if it already has. Call
 * CL.doi_video_init() to render elements added to the page later.
 *
 * Programmatic use (still supported):
 *
 *   CL.doi_video_player(elem, doi, item_no, width, height);
 */
(function(document, window) {
    'use strict';

    let CL = {};
    if (window.CL === undefined) {
        window.CL = {};
    } else {
        CL = Object.assign({}, window.CL);
    }

    /* normalizeDoi accepts "10.x/y", "doi:10.x/y" or "https://doi.org/10.x/y" */
    function normalizeDoi(doi) {
        return String(doi).trim()
            .replace(/^(https?:\/\/)?(dx\.)?doi\.org\//i, '')
            .replace(/^doi:/i, '');
    }

    function isVideo(media_type) {
        return String(media_type).toLowerCase().startsWith('video/');
    }

    /* doi_media_list retrieves [{media_url, media_type}, ...] for a DOI */
    CL.doi_media_list = function (doi, fnCallback) {
        let self = this,
            doi_url = 'https://api.datacite.org/dois/' + encodeURI(normalizeDoi(doi)) + '/media';
        self.httpGet(doi_url, "application/json", function(data, err) {
            if (err) {
                return fnCallback([], err);
            }
            if (data && 'data' in data && Array.isArray(data.data)) {
                return fnCallback(data.data.map(function(obj) {
                    let attr = obj.attributes || {};
                    return {
                        "media_url": attr.url || '',
                        "media_type": attr.mediaType || ''
                    };
                }), '');
            }
            return fnCallback([], '');
        });
    };

    CL.doi_media = function (doi, item_no, fnRenderCallback) {
        let self = this;
        self.doi_media_list(doi, function(list, err) {
            if (err) {
                return fnRenderCallback({}, err);
            }
            if (list.length > item_no) {
                let item = list[item_no];
                err = '';
                if (item.media_url === '') {
                    err += ' missing url';
                }
                if (item.media_type === '') {
                    err += ' missing media type';
                }
                return fnRenderCallback(item, err);
            }
            return fnRenderCallback({}, 'No media found for ' + doi);
        });
    };

    /*
     * doi_video_player renders a native HTML5 video player in elem. If
     * item_no is undefined the first video in the DOI's media list is used.
     * Messages are always inserted as text, never as HTML.
     */
    CL.doi_video_player = function(elem, doi, item_no, width = 640, height = 480) {
        let self = this;
        function fail(msg) {
            elem.textContent = 'Could not render ' + doi + ', ' + msg;
        }
        self.doi_media_list(doi, function(list, err) {
            if (err) {
                return fail(err);
            }
            let item;
            if (item_no === undefined) {
                item = list.find(function(m) { return isVideo(m.media_type); });
                if (item === undefined) {
                    return fail('no video media found');
                }
            } else {
                item = list[item_no];
                if (item === undefined) {
                    return fail('no media found for item ' + item_no);
                }
                if (item.media_url === '' || item.media_type === '') {
                    return fail('missing url or media type');
                }
                if (!isVideo(item.media_type)) {
                    return fail('item ' + item_no + ' is ' + item.media_type + ', not a video');
                }
            }
            let video = document.createElement('video'),
                source = document.createElement('source'),
                note = document.createElement('p');
            video.controls = true;
            video.preload = 'metadata';
            video.width = width;
            video.height = height;
            source.src = item.media_url;
            source.type = item.media_type;
            note.textContent = 'This video cannot be played in your browser. ';
            /*
             * CaltechDATA answers a file request with a redirect to a signed
             * storage link that is only good for about a minute, yet that
             * redirect is marked cacheable for hours. A browser holding a
             * stale redirect fails here, so on the first failure retry once
             * with a unique query string to get a fresh redirect.
             */
            let retried = false;
            source.addEventListener('error', function() {
                if (retried) {
                    return fail('the media could not be loaded from ' + item.media_url);
                }
                retried = true;
                source.src = item.media_url +
                    (item.media_url.indexOf('?') === -1 ? '?' : '&') +
                    'cl-retry=' + Date.now();
                video.load();
            });
            video.appendChild(source);
            video.appendChild(note);
            elem.textContent = '';
            elem.appendChild(video);
        });
    };

    /*
     * doi_video_init renders every element under root (default: the whole
     * document) that has a data-doi-video attribute. Elements are only
     * rendered once. Returns the number of elements started.
     */
    CL.doi_video_init = function(root) {
        let nodes = (root || document).querySelectorAll('[data-doi-video]'),
            started = 0;
        function num(s, fallback) {
            let n = parseInt(s, 10);
            return isNaN(n) ? fallback : n;
        }
        for (let i = 0; i < nodes.length; i++) {
            let node = nodes[i], ds = node.dataset;
            if (ds.doiVideoReady === 'true' || !ds.doiVideo) {
                continue;
            }
            ds.doiVideoReady = 'true';
            window.CL.doi_video_player(node, ds.doiVideo,
                num(ds.doiVideoItem, undefined),
                num(ds.doiVideoWidth, 640),
                num(ds.doiVideoHeight, 480));
            started++;
        }
        return started;
    };

    /* NOTE: we need to update the global CL after adding our methods */
    if (window.CL === undefined) {
        window.CL = {};
    }
    window.CL = Object.assign(window.CL, CL);

    /* Render declarative players, tolerating <script defer> and async loading */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            window.CL.doi_video_init(document);
        });
    } else {
        window.CL.doi_video_init(document);
    }
}(document, window));
