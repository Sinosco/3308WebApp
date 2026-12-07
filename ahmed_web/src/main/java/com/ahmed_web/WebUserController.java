package com.ahmed_web;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.ObjectMapper;

import model.webUser.*;
import dbUtils.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import view.WebUserView;

@RestController
public class WebUserController {

    @RequestMapping(value = "/webUser/getAll", produces = "application/json")
    public String allUsers() {

        StringDataList list = new StringDataList(); // dbError empty, list empty
        DbConn dbc = new DbConn();
        list = WebUserView.getAllUsers(dbc);

        dbc.close(); // EVERY code path that opens a db connection must close it
                     // (or else you have a database connection leak).

        return Json.toJson(list); // convert sdl obj to JSON Format and return that.
    }

    @RequestMapping(value = "/webUser/login", params = { "userEmail", "userPassword" }, produces = "application/json")
    public String login(@RequestParam("userEmail") String userEmail,
            @RequestParam("userPassword") String userPassword,
            HttpServletRequest request) {

        StringData sd = new StringData();

        DbConn dbc = new DbConn();
        sd.errorMsg = dbc.getErr();
        if (sd.errorMsg.length() > 0) {
            dbc.close();
            return Json.toJson(sd);
        }

        sd = WebUserView.login(dbc, userEmail, userPassword);
        dbc.close();

        HttpSession session = request.getSession();
        if (sd.errorMsg.length() == 0) {
            session.setAttribute("loggedOnUser", sd);
        } else {
            session.invalidate();
        }

        return Json.toJson(sd);
    }

    @RequestMapping(value = "/webUser/getProfile", produces = "application/json")
    public String getProfile(HttpServletRequest request) {

        StringData sd = new StringData();
        HttpSession session = request.getSession();

        if (session.getAttribute("loggedOnUser") != null) {
            sd = (StringData) session.getAttribute("loggedOnUser");
        } else {
            sd.errorMsg = "no user logged on";
        }

        return Json.toJson(sd);
    }

    @RequestMapping(value = "/webUser/logoff", produces = "application/json")
    public String logoff(HttpServletRequest request) {

        StringData sd = new StringData();
        request.getSession().invalidate();
        sd.errorMsg = "user is now logged off";

        return Json.toJson(sd);
    }

    @GetMapping(value = "/webUser/insert", params = { "jsonData" }, produces = "application/json")
    public String insert(@RequestParam("jsonData") String jsonInsertData) {

        StringData errorMsgs = new StringData();

        if ((jsonInsertData == null) || jsonInsertData.length() == 0) {
            errorMsgs.errorMsg = "Cannot insert. No user data was provided in JSON format";
        } else {
            System.out.println("user data for insert (JSON): " + jsonInsertData);
            try {
                ObjectMapper mapper = new ObjectMapper();
                StringData insertData = mapper.readValue(jsonInsertData, StringData.class);
                System.out.println("user data for insert (java obj): " + insertData.toString());

                DbConn dbc = new DbConn();
                errorMsgs.errorMsg = dbc.getErr();
                if (errorMsgs.errorMsg.length() == 0) { // db connection OK
                    errorMsgs = DbMods.insert(insertData, dbc);
                }
                dbc.close();
            } catch (Exception e) {
                String msg = "Could not convert jsonData to model.webUser.StringData obj: " +
                        jsonInsertData + " - or other error in controller for 'webUser/insert': " +
                        e.getMessage();
                System.out.println(msg);
                errorMsgs.errorMsg += ". " + msg;
            }
        }
        return Json.toJson(errorMsgs);
    }

    // Returns one web_user record (as JSON) so the client can pre-fill the update UI.
    @GetMapping(value = "/webUser/getById", params = { "userId" }, produces = "application/json")
    public String getById(@RequestParam("userId") String userId) {

        StringData sd = new StringData();
        if (userId == null) {
            sd.errorMsg = "Error: URL must be webUser/getById?userId=xx " +
                    "where xx is the web_user_id of the desired web_user record.";
        } else {
            DbConn dbc = new DbConn();
            sd.errorMsg = dbc.getErr(); // "" unless there is a db connection error
            if (sd.errorMsg.length() == 0) { // db connection OK
                sd = DbMods.getById(dbc, userId);
            }
            dbc.close(); // EVERY code path that opens a db connection must close it
        }
        return Json.toJson(sd);
    }

    // Keeps the @GetMapping short: get input, get db connection, convert JSON <-> POJO.
    // All validation and SQL is in DbMods.update.
    @GetMapping(value = "/webUser/update", params = { "jsonData" }, produces = "application/json")
    public String update(@RequestParam("jsonData") String jsonUpdateData) {

        StringData errorData = new StringData();

        if ((jsonUpdateData == null) || jsonUpdateData.length() == 0) {
            errorData.errorMsg = "Cannot update. No user data was provided in JSON format";
        } else {
            System.out.println("user data for update (JSON): " + jsonUpdateData);
            try {
                ObjectMapper mapper = new ObjectMapper();
                StringData updateData = mapper.readValue(jsonUpdateData, StringData.class);
                System.out.println("user data for update (java obj): " + updateData.toString());

                DbConn dbc = new DbConn();
                errorData.errorMsg = dbc.getErr(); // "" unless there is a db connection error
                if (errorData.errorMsg.length() == 0) { // db connection OK
                    errorData = DbMods.update(updateData, dbc);
                }
                dbc.close(); // EVERY code path that opens a db connection must close it
            } catch (Exception e) {
                String msg = "Could not convert jsonData to model.webUser.StringData obj: " +
                        jsonUpdateData + " - or other error in controller for 'webUser/update': " +
                        e.getMessage();
                System.out.println(msg);
                errorData.errorMsg += ". " + msg;
            }
        }
        return Json.toJson(errorData);
    }

    @GetMapping(value = "/webUser/delete", params = { "userId" }, produces = "application/json")
    public String delete(@RequestParam("userId") String deleteUserId) {
        StringData sd = new StringData();
        if (deleteUserId == null) {
            sd.errorMsg = "Error: URL must be webUser/delete?userId=xx where xx is the " +
                    "web_user_id of the web_user record to be deleted.";
        } else {
            DbConn dbc = new DbConn();
            sd.errorMsg = DbMods.delete(dbc, deleteUserId);
            dbc.close();
        }
        return Json.toJson(sd);
    }
}