import * as Realm from "realm-web";

/* User Authentication */

export const app = new Realm.App({
    id: "application-0-wxhtxej",
});

export async function registerUser(name: string, email: string, password: string) {
    try {
        await app.emailPasswordAuth.registerUser({
            email: email,
            password: password,
        });

        await loginUser(email, password)

        if (app.currentUser) {
            var data = await app.currentUser.refreshCustomData()
            const customData = app.currentUser.mongoClient("mongodb-atlas").db('kink_db').collection("users")
            await customData.updateOne(
                { _id: {$oid: data._id} },
                { $set: { display_name: name } }
            )

            await app.currentUser.refreshCustomData()
        }
    } catch (err) {
        throw err
    }
}

export async function loginUser(email: string, password: string) {
    try {
        const credentials = Realm.Credentials.emailPassword(
            email,
            password
        );

        // return user object
        const user = await app.logIn(credentials);
        return user;
    } catch (err) {
        throw err
    }

}

export async function logoutUser() {
    sessionStorage.clear()
    localStorage.clear()
    await app.currentUser?.logOut()
}