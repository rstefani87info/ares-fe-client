import { ARESFeature } from "@ares/core/feature.js";
import { getAsKebabCase } from "@ares/data-text";

/**
 * @description doclets.index.aReSInit
 * @param {Object} aReS
 */
export function aReSInit(aReS) {
    if (aReS.client) {return;}
    aReS.clientSettings = aReS.clientSettings || aReS.clientConfig || [];
    new ARESClient(aReS, aReS.clientSettings);
}

export class ARESClient extends ARESFeature {
    constructor(aReS, settings, aReSClientCaller) {
        super(aReS, settings, aReSClientCaller, 'client');
        const metadata = { type: 'client', name: this.name, uuid: this.uuid };
        const featureUseId = this.trackFeatureUseStart(metadata);
        try {
            this.execute({}, metadata);
        } catch (error) {
            this.trackFeatureFailure(featureUseId, false, error);
            throw error;
        }
    }

    get functionalities() {
        return this.settings.functionalities || {};
    }

    get uuid() {
        return `${this.aReS.uuid}.${super.uuid}`;
    }

    get onPageDetected() {
        return typeof this.settings.onPageDetected === "function" ? this.settings.onPageDetected : ()=>null;
    }
}

export class ARESClientComponent extends ARESFeature {
    constructor(aReS, settings, callerComponent) {
        super(aReS, settings, callerComponent);
    }

    get title() {
        return this.settings.title || this.name;
    }

    get subtitle() {
        return this.settings.subtitle || this.name;
    }

    get descriptionKey() {
        return this.settings.descriptionKey || this.name;
    }

    getInitializationMessages(data, metadata) {
        const f = this.settings.initializationMessages;
        switch(typeof f){
            case "string":
                return [f];
            case "function":
                return f(data, metadata);
            default:
                return [];
        }
    }

    getUserGuide(data, metadata) {
        const f = this.settings.userGuide;
        switch(typeof f){
            case "string":
                return f;
            case "function":
                return f(data, metadata);
            default:
                return '';
        }
    }
}

export class ARESAppMask extends ARESClientComponent {
    constructor(aReS, settings, client) {
        super(aReS, settings, client);
    }
}

export class ARESMenu extends ARESClientComponent {
    constructor(aReS, settings, callerAppMask) {
        super(aReS, settings, callerAppMask);
         
    }

    get completePath() {
        return `${this.client.path}/${this.path}`;
    }

    get path() {
        return getAsKebabCase(`${this.settings.path || super.uuid}`);
    }
}

export class ARESClientPage extends ARESFeature {
    constructor(aReS, settings, client, callerPage) {
        super(aReS, settings);
        this.client = client;
        this.callerPage = callerPage;
        this.client.pages = client.pages || {};
        this.client.pages[this.uuid] = this;
        this.client.pageMap = this.client.pageMap || {};
        this.client.pageMap[this.path] = this;
    }

    get completePath() {
        return `${this.client.path}/${this.path}`;
    }

    get path() {
        return getAsKebabCase(`${this.settings.path || super.uuid}`);
    }
}

export class ARESForm extends ARESClientComponent {

    constructor(aReS, settings, callerPage) {
        super(aReS, settings, callerPage);
    }
}