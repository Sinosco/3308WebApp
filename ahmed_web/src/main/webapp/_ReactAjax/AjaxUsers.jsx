const AjaxUsers = ({url}) => {

    console.log("AjaxUsers running");

    // Tell React that 'items' (an array of objects) is a state variable 
    // that (when changed) should redisplay this component.
    // Set its initial value to [], an empty array.
    const [items, setItems] = React.useState([]);

    // Tell React that "error" is a state variable that (when changed) 
    // should redisplay this component. Set its initial value to null.
    const [error, setError] = React.useState(null);
    const [dbList, setDbList] = React.useState([]);

    const [filterInput, setFilterInput] = React.useState(""); // what is typed
    const [filteredList, setFilteredList] = React.useState([]);           // what Search last applied
    const [isLoading, setIsLoading] = React.useState(true);

    // useEffect 2nd parameter is an array of elements that 
    // (if any of those state variables change) should trigger the function specified 
    // as the 1st useEffect parameter. 
    // RUN ONCE PATTERN: If you put [] as 2nd param, it runs the 1st param (fn) once. 
    React.useEffect(() => {

        // ajax_alt takes three parameters: the URL to read, Success Fn, Failure Fn.
        ajax_alt(
            "webUser/getAll",

            // success function (anonymous)
            function (obj) {   // success function gets obj from ajax_alt
                if (obj.dbError.length > 0) {
                    setError({friendly: "Database currently unavailable.", technical: obj.dbError});
                } else {
                    console.log("in AjaxUsers, here is web user list (on the next line):");
                    console.log(obj.webUserList);
                    const list = obj.webUserList; jsSort(list, "userEmail", "text");
                    setDbList(list);
                    setFilteredList(list);
                }
                setIsLoading(false); // set isLoading last to prevent premature rendering. 
            },

            // failure function (also anonymous)
            function (msg) {       // failure function gets error message from ajax_alt
                console.log("Ajax error encountered: " + msg);
                setError({friendly: "Unable to load the user list from the server.", technical: "AJAX Error: " + msg});
                setIsLoading(false); // set isLoading last to prevent premature rendering.
            }
        );
    }, []);

    const doFilter = (filterInputVal) => {
        let newList = filterObjList(dbList, filterInputVal);
        console.log("function doFilter. filterInputVal is: " + filterInputVal +
            ". See filtered list on next line:");
        console.log(newList);
        setFilteredList(newList);
    };

    const clearFilter = () => {
        setFilterInput("");
        doFilter("");
        setFilteredList(dbList.slice());
    }

    function callInsert() { window.location.hash = "#/userInsert"; }

    function deleteUser(userObj) {
        modalFw.confirm(
            "Do you really want to delete " + userObj.userEmail + " (id " + userObj.webUserId + ")?",
            function () {
                ajax_alt(
                    "webUser/delete?userId=" + encodeURIComponent(userObj.webUserId),

                    function (obj) {
                        if (obj.errorMsg.length === 0) {
                            setDbList((prev) => prev.filter((u) => u.webUserId !== userObj.webUserId));
                            setFilteredList((prev) => prev.filter((u) => u.webUserId !== userObj.webUserId));
                            modalFw.snackBar("User " + userObj.userEmail + " was deleted.", 3000);
                        } else {
                            modalFw.alert(obj.errorMsg);
                        }
                    },

                    function (msg) {
                        modalFw.alert("Cannot delete this user because the server could not be reached. " + msg);
                    }
                );
            }
        );
    }

    function sortByProp(propName, sortType) {
        let listCopy = structuredClone(dbList);  

        jsSort(listCopy, propName, sortType);
        console.log("Sorted list is below");
        console.log(listCopy);
        setDbList(listCopy);

        let filteredCopy = structuredClone(filteredList);
        jsSort(filteredCopy, propName, sortType);
        console.log("Sorted filtered list is below");
        console.log(filteredCopy);
        setFilteredList(filteredCopy);
    }


    if (isLoading) {
        console.log("Is Loading...");
        return <div> Loading... </div>
    }

    if (error) {
        console.log("Error...");
        return (
            <div>
                <p><strong>{error.friendly}</strong></p>
                <p>Technical details: {error.technical}</p>
            </div>
        );

    }

    console.log("items for UserTable on next line");
    console.log(items);

    /* Note that the sort icons are included (below) -- just to show you 
    how to style them -- but these icons do not have any functionality 
    in the Lab Activity. They'll get that in the HW of this module. */
    return (
        <div className="clickSort">
            <h3>
                Filterable User List &nbsp;
                <img src="icons/dark/blackInsert.png" title="Insert a new user" alt="Insert" onClick={callInsert} />
                &nbsp;
                <input value={filterInput} onChange={(e) => setFilterInput(e.target.value)} />
                &nbsp;
                <button onClick={() => doFilter(filterInput)}>Search</button>
                &nbsp;
                <button onClick={clearFilter}>Clear</button>
            </h3>


            <table>
                <tr>
                    <th></th> {/* column for the edit icon */}
                    <th></th> {/* column for the delete icon */}
                    <th onClick={() => sortByProp("userEmail", "text")} >
                            <img src="icons/dark/blackDownSort.png" />Email
                        </th>
                        <th className="textAlignCenter">Image</th>
                        <th onClick={() => sortByProp("birthday", "date")}
                            className="textAlignCenter">
                            <img src="icons/dark/blackDownSort.png" />Birthday
                        </th>
                        <th onClick={() => sortByProp("membershipFee", "number")}
                            className="textAlignRight" >
                            <img src="icons/dark/blackDownSort.png" />Membership Fee
                        </th>
                        <th onClick={() => sortByProp("userRoleType", "text")}>
                            <img src="icons/dark/blackDownSort.png" />Role
                        </th>
                        <th>Error</th>

                </tr>

                {
                    filteredList.map((listObj, index) =>
                        <tr key={listObj.webUserId || index}>
                            <td>
                                <a href={"#/userUpdate/" + listObj.webUserId}>
                                    <img src="icons/dark/blackUpdate.png" className="clickLink"
                                        title="Edit this user" alt="Edit" />
                                </a>
                            </td>
                            <td>
                                <img src="icons/dark/blackDelete.png" className="clickLink"
                                    title="Delete this user" alt="Delete" onClick={() => deleteUser(listObj)} />
                            </td>
                            <td>{listObj.userEmail} ({listObj.webUserId})</td>
                            <td className="shadowImage textAlignCenter"><img src={listObj.userImage} /></td>
                            <td className="textAlignCenter">{listObj.birthday}</td>
                            <td className="textAlignRight">{listObj.membershipFee}</td>
                            <td className="nowrap">{listObj.userRoleId} {listObj.userRoleType}</td>
                            <td>{listObj.errorMsg}</td>
                        </tr>
                    )
                }

            </table>
        </div>
    );




}; // function AjaxUsers