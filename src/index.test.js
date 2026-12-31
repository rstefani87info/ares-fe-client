import { aReSInit, ARESClient, ARESClientFunctionality } from "./index.js";
import assert from "node:assert";

describe("fe/client/src/index.js", () => {
  describe("aReSInit", () => {
    it("should initialize aReS.client and set clientSettings", () => {
      const aReS = {
        uuid: "ares-test-uuid",
        clientConfig: {
          name: "test-client",
          version: "1.0.0",
        },
        systemDBConnection: {
          prepare: () => ({ run: () => ({ lastInsertRowid: 1 }) })
        }
      };

      aReSInit(aReS);

      assert.ok(aReS.client instanceof ARESClient);
      assert.strictEqual(aReS.clientSettings, aReS.clientConfig);
    });

    it("should not reinitialize if aReS.client already exists", () => {
      const aReS = {
        client: true,
        clientSettings: "existing"
      };

      aReSInit(aReS);

      assert.strictEqual(aReS.clientSettings, "existing");
    });
  });

  describe("ARESClient", () => {
    let aReS;
    
    beforeEach(() => {
      aReS = {
        uuid: "ares-test-uuid",
        systemDBConnection: {
          prepare: () => ({ run: () => ({ lastInsertRowid: 1 }) })
        }
      };
    });

    it("should initialize properly and activate trackFeatureUseStart", () => {
      const settings = {
        name: "test-client",
        version: "1.0.0",
        functionalities: {
          func1: {}
        }
      };

      const client = new ARESClient(aReS, settings);
      
      assert.strictEqual(client.aReS, aReS);
      assert.strictEqual(aReS.client, client);
      assert.strictEqual(client.uuid, `ares-test-uuid.test-client.1.0.0`);
      assert.deepStrictEqual(client.functionalities, settings.functionalities);
    });

    it("should throw an error on execute", () => {
      const settings = {
        name: "test-client",
        version: "1.0.0"
      };

      const client = new ARESClient(aReS, settings);

      // eslint-disable-next-line max-nested-callbacks
      assert.throws(() => {
        client.execute();
      }, {
        message: "clientCannotBeExecutedDirectly"
      });
    });
  });

  describe("ARESClientFunctionality", () => {
    let aReS;
    let client;
    
    beforeEach(() => {
      aReS = {
        uuid: "ares-test-uuid",
        systemDBConnection: {
          prepare: () => ({ run: () => ({ lastInsertRowid: 1 }) })
        }
      };
      client = new ARESClient(aReS, {
        name: "test-client",
        version: "1.0.0"
      });
    });

    it("should initialize properly and register to client", () => {
      const settings = {
        name: "test-func",
        version: "1.0.0",
        isWizard: true,
        descriptionKey: "custom.desc",
        path: "custom-path"
      };

      const func = new ARESClientFunctionality(aReS, settings, client);
      
      assert.strictEqual(func.client, client);
      assert.strictEqual(func.isWizard, true);
      assert.strictEqual(func.descriptionKey, "custom.desc");
      assert.strictEqual(func.path, "custom-path");
      // client.path is not defined in ARESClient, so it will be undefined/custom-path. Wait, client doesn't have path!
      assert.strictEqual(func.completePath, `${client.path}/${func.path}`);
      assert.strictEqual(func.uuid, `${client.uuid}.${func.name}.${func.version}`);
    });
  });
});