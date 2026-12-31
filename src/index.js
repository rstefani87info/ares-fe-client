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

export class ARESClientComponent extends ARESFeature {
    constructor(aReS, settings, callerComponent) {
        if (callerComponent && !(callerComponent instanceof ARESClientComponent)) {
            throw new Error("invalidCallerComponentType");
        }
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

    get icon() {
        return this.settings.icon || null;
    }

    get render() {
        return typeof this.settings.render === 'function' ? (...params) => this.settings.render(...params) : () => null;
    }

    get action() {
        return this.render;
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

/**
 * @description doclets.index.ARESClient
 * @param {Object} aReS
 * @param {Object} settings
 * @param {ARESClient} [aReSClientCaller]
 */
export class ARESClient extends ARESClientComponent {
    constructor(aReS, settings, aReSClientCaller) {
        if (aReSClientCaller && !(aReSClientCaller instanceof ARESClient)) {
            throw new Error("invalidCallerMustBeARESClient");
        }
        super(aReS, settings, aReSClientCaller);
        const metadata = { type: 'client', name: this.name, uuid: this.uuid };
        const featureUseId = this.trackFeatureUseStart(metadata);
        try {
            if (settings.theme) {
                this.theme = new ARESTheme(settings.theme, this);
            }
            if (settings.appMask) {
                this.appMask = new ARESAppMask(settings.appMask, this);
            }
            
            this.execute({}, metadata);
            const caller = this.callerFeature ?? this.aReS;
            caller.clients = caller.clients || {};
            caller.clients[this.uuid] = this;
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

    get logo() {
        return this.settings.logo || null;
    }
}

/**
 * @description doclets.index.ARESAppMask
 * @param {Object} settings
 * @param {ARESClient} client
 */
export class ARESAppMask extends ARESClientComponent {
    constructor(settings, client) {
        if (!(client instanceof ARESClient)) {
            throw new Error("invalidClientInstance");
        }
        super(client.aReS, settings, client);
        if (settings.appBar) {
            this.appBar = new ARESAppBar(settings.appBar, this);
        }
        if (settings.appContainer) {
            this.appContainer = new ARESAppContainer(settings.appContainer, this);
        }
    }
    
    get client() {
        return this.callerFeature || null;
    }
}

/**
 * @description doclets.index.ARESAppBar
 * @param {Object} settings
 * @param {ARESAppMask} callerAppMask
 */
export class ARESAppBar extends ARESClientComponent {
    constructor(settings, callerAppMask) {
        if (!(callerAppMask instanceof ARESAppMask)) {
            throw new Error("invalidCallerMustBeARESAppMask");
        }
        super(callerAppMask.aReS, settings, callerAppMask);
        this.menus = (settings.menus || []).map(m => new ARESMenu(m, this));
    }
    
    get callerAppMask() {
        return this.callerFeature || null;
    }
    
    get client() {
        return this.callerAppMask?.client || null;
    }

    get path() {
        return getAsKebabCase( this.name );
    }
    
    get completePath() {
        return this.path;
    }

    get position() {
        return this.settings.position || 'left';
    }
}

/**
 * @description doclets.index.ARESAppContainer
 * @param {Object} settings
 * @param {ARESAppMask} callerAppMask
 */
export class ARESAppContainer extends ARESClientComponent {
    constructor(settings, callerAppMask) {
        if (!(callerAppMask instanceof ARESAppMask)) {
            throw new Error("invalidCallerMustBeARESAppMask");
        }
        super(callerAppMask.aReS, settings, callerAppMask);
    }
    
    get callerAppMask() {
        return this.callerFeature || null;
    }
    
    get client() {
        return this.callerAppMask?.client || null;
    }
}

/**
 * @description doclets.index.ARESMenu
 * @param {Object} settings
 * @param {ARESAppBar|ARESMenu} callerAppBarOrMenu
 */
export class ARESMenu extends ARESClientComponent {
    constructor(settings, callerAppBarOrMenu) {
        if (!(callerAppBarOrMenu instanceof ARESAppBar) && !(callerAppBarOrMenu instanceof ARESMenu)) {
            throw new Error("invalidCallerMustBeARESAppBarOrARESMenu");
        }
        super(callerAppBarOrMenu.aReS, settings, callerAppBarOrMenu);
        this.subMenus = (settings.subMenus || []).map(m => new ARESMenu(m, this));
        this.entries = (settings.entries || []).map(e => new ARESMenuEntry(e, this));
    }

    get completePath() {
        return `${this.callerFeature.path}/${this.path}`;
    }

    get path() {
        return getAsKebabCase(`${this.settings.path || super.uuid}`);
    }

    get callerAppBar() {
        return this.callerMenu?.callerAppBar || (this.callerFeature instanceof ARESAppBar ? this.callerFeature : null);
    }

    get callerMenu() {
        return this.callerFeature instanceof ARESMenu ? this.callerFeature : null;
    }
    
    get client() {
        return this.callerFeature?.client || null;
    }

    get isExpanded() {
        return this.settings.isExpanded || false;
    }
}

export class ARESMenuEntry extends ARESClientComponent {
    constructor(settings, callerMenu) {
        if (!(callerMenu instanceof ARESMenu)) {
            throw new Error("invalidCallerMustBeARESMenu");
        }
        super(callerMenu.aReS, settings, callerMenu);
        if (settings.page) {
            this.page = new ARESClientPage(settings.page, this.client, this);
        }
    }
    
    get completePath() {
        return `${this.callerFeature.path}/${this.path}`;
    }
    
    get path() {
        return getAsKebabCase(`${this.settings.path || super.uuid}`);
    }
    
    get callerMenu() {
        return this.callerFeature;
    }
    
    get callerAppBar() {
        return this.callerMenu?.callerAppBar;
    }
    
    get client() {
        return this.callerFeature?.client || null;
    }

    get onSelect() {
        return typeof this.settings.onSelect === 'function' ? this.settings.onSelect : null;
    }
}

/**
 * @description doclets.index.ARESTheme
 * @param {Object} settings
 * @param {ARESClient} client
 */
export class ARESTheme extends ARESClientComponent {
    constructor(settings, client) {
        if (!(client instanceof ARESClient)) {
            throw new Error("invalidClientInstance");
        }
        super(client.aReS, settings, client);
    }
    
    get client() {
        return this.callerFeature || null;
    }

    get colors() {
        return this.settings.colors || {};
    }

    get typography() {
        return this.settings.typography || {};
    }
}

/**
 * @description doclets.index.ARESClientPage
 * @param {Object} settings
 * @param {ARESClient} client
 * @param {ARESClientPage|ARESMenuEntry} [pageCaller]
 */
export class ARESClientPage extends ARESClientComponent {
    constructor(settings, client, pageCaller) {
        if (!(client instanceof ARESClient)) {
            throw new Error("invalidClientInstance");
        }
        if (pageCaller && !(pageCaller instanceof ARESClientPage) && !(pageCaller instanceof ARESMenuEntry)) {
            throw new Error("invalidCallerMustBeARESClientPageOrARESMenuEntry");
        }
        super(client.aReS, settings, pageCaller);
        this.client = client;
        this.client.pages = client.pages || {};
        this.client.pages[this.uuid] = this;
        this.client.pageMap = this.client.pageMap || {};
        this.client.pageMap[this.path] = this;
    }

    get callerPage() {
        return this.callerFeature instanceof ARESClientPage ? this.callerFeature : null;
    }

    get completePath() {
        return `${this.client.path}/${this.path}`;
    }

    get path() {
        return getAsKebabCase(`${this.settings.path || super.uuid}`);
    }

    get menuEntry() {
        return this.callerFeature instanceof ARESMenuEntry ? this.callerFeature : null;
    }

    get menu() {
        return this.menuEntry?.callerMenu || null;
    }

    get isPublic() {
        return this.settings.isPublic || false;
    }
}

/**
 * @description doclets.index.ARESForm
 * @param {Object} aReS
 * @param {Object} settings
 * @param {ARESClientPage} [callerPage]
 */
export class ARESForm extends ARESClientComponent {
    constructor(aReS, settings, callerPage) {
        if (callerPage && !(callerPage instanceof ARESClientPage)) {
            throw new Error("invalidCallerMustBeARESClientPage");
        }
        super(aReS, settings, callerPage);
    }
    
    get callerPage() {
        return this.callerFeature instanceof ARESClientPage ? this.callerFeature : null;
    }
    
    get client() {
        return this.callerPage?.client || null;
    }

    get fields() {
        return this.settings.fields || [];
    }

    get onSubmit() {
        return typeof this.settings.onSubmit === 'function' ? this.settings.onSubmit : null;
    }
}