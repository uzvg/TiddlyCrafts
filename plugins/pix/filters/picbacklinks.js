/*\
title: $:/plugins/uzvg/pix/filters/picbacklinks.js
type: application/javascript
module-type: filteroperator

[[ImageTitle]picbacklinks[]] returns the tiddlers that insert ImageTitle with <<pic>>.
Only literal image names are detected ("img" or the first positional argument);
values computed at render time are not indexed.
\*/
"use strict";

/*
Collect the literal image titles referenced by <<pic>> invocations in a tiddler
*/
function getPicImages(wiki,tiddler) {
	var type = tiddler.fields.type;
	// <<pic>> is wikitext syntax; skip binary and non-wikitext tiddlers (e.g. $:/core)
	if((type && type !== "text/vnd.tiddlywiki") || wiki.isBinaryTiddler(tiddler.fields.title)) {
		return [];
	}
	var parser = wiki.parseText(type,tiddler.fields.text || "",{});
	if(!parser) {
		return [];
	}
	var images = [],
		seen = Object.create(null),
		check = function(nodes) {
			for(var i=0; i<nodes.length; i++) {
				var node = nodes[i];
				if(node.type === "transclude" && node.attributes.$variable &&
						node.attributes.$variable.value === "pic") {
					var img = node.attributes.img || node.attributes["0"];
					if(img && img.type === "string" && !seen[img.value]) {
						seen[img.value] = true;
						images.push(img.value);
					}
				}
				if(node.children) {
					check(node.children);
				}
			}
		};
	check(parser.tree);
	return images;
}

exports.picbacklinks = function(source,operator,options) {
	var wiki = options.wiki,
		targets = Object.create(null),
		results = new $tw.utils.LinkedList();
	source(function(tiddler,title) {
		targets[title] = true;
	});
	wiki.forEachTiddler({includeSystem: true},function(sourceTitle,sourceTiddler) {
		var images = wiki.getCacheForTiddler(sourceTitle,"picbacklinks",function() {
			return getPicImages(wiki,sourceTiddler);
		});
		for(var i=0; i<images.length; i++) {
			if(targets[images[i]]) {
				results.push(sourceTitle);
				break;
			}
		}
	});
	return results.makeTiddlerIterator(wiki);
};
